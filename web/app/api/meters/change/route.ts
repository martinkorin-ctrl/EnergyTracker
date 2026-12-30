import { NextRequest, NextResponse } from "next/server";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
const validDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const oldMeterId = body?.oldMeterId;
  const changeDate = body?.changeDate;
  const oldFinalReading = Number(body?.oldFinalReading);
  const newMeterName = typeof body?.newMeterName === "string" ? body.newMeterName.trim() : "";
  const newMeterNumber = typeof body?.newMeterNumber === "string" ? body.newMeterNumber.trim() : null;
  const newInitialReading = body?.newInitialReading === "" || body?.newInitialReading == null ? 0 : Number(body.newInitialReading);
  const note = typeof body?.note === "string" ? body.note.trim() : null;

  if (typeof oldMeterId !== "string" || !/^[0-9a-f-]{36}$/i.test(oldMeterId) ||
      !validDate(changeDate) || body?.oldFinalReading === "" ||
      !Number.isFinite(oldFinalReading) || oldFinalReading < 0 ||
      !Number.isFinite(newInitialReading) || newInitialReading < 0 || !newMeterName) {
    return NextResponse.json({ message: "Bitte alle Pflichtfelder mit gültigen Werten ausfüllen." }, { status: 400 });
  }

  const pool = getDatabasePool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `SELECT m.*, c.name AS channel_name FROM meters m
       JOIN measurement_channels c ON c.id = m.measurement_channel_id
       WHERE m.id = $1 AND m.household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1)
       FOR UPDATE OF m`,
      [oldMeterId],
    );
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Alter Zähler nicht gefunden." }, { status: 404 });
    }
    const oldMeter = result.rows[0];
    if (oldMeter.removed_on) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Dieser Zähler wurde bereits ausgebaut." }, { status: 409 });
    }
    if (changeDate < oldMeter.installed_on) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Das Wechseldatum liegt vor dem Einbaudatum des alten Zählers." }, { status: 400 });
    }
    const latest = await client.query(
      `SELECT id, reading_date, value FROM meter_readings
       WHERE meter_id = $1 AND status <> 'void' ORDER BY reading_date DESC LIMIT 1`,
      [oldMeterId],
    );
    if (latest.rowCount && latest.rows[0].reading_date > changeDate) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Es gibt bereits einen späteren Zählerstand. Das Wechseldatum muss mindestens auf dessen Datum liegen." }, { status: 400 });
    }
    if (latest.rowCount && oldFinalReading < Number(latest.rows[0].value) && latest.rows[0].reading_date < changeDate) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Der Abschlussstand darf nicht kleiner als der letzte Zählerstand sein." }, { status: 400 });
    }
    const sameDay = await client.query(
      `SELECT id, value FROM meter_readings WHERE meter_id = $1 AND reading_date = $2 AND status <> 'void'`,
      [oldMeterId, changeDate],
    );
    let oldFinalId: string;
    if (sameDay.rowCount) {
      if (Number(sameDay.rows[0].value) !== oldFinalReading) {
        await client.query("ROLLBACK");
        return NextResponse.json({ message: "Am Wechseltag existiert bereits ein abweichender Zählerstand. Bitte gleiche ihn zuerst ab." }, { status: 409 });
      }
      oldFinalId = sameDay.rows[0].id;
    } else {
      const finalResult = await client.query(
        `INSERT INTO meter_readings (meter_id, reading_date, value, note)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [oldMeterId, changeDate, oldFinalReading, note || "Abschlussstand beim Zählerwechsel"],
      );
      oldFinalId = finalResult.rows[0].id;
    }

    await client.query("UPDATE meters SET removed_on = $2, updated_at = now() WHERE id = $1", [oldMeterId, changeDate]);
    const newMeterResult = await client.query(
      `INSERT INTO meters (household_id, measurement_channel_id, name, meter_number, installed_on, initial_reading, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, name, meter_number, installed_on`,
      [oldMeter.household_id, oldMeter.measurement_channel_id, newMeterName, newMeterNumber || null, changeDate, newInitialReading, note || null],
    );
    const newMeter = newMeterResult.rows[0];
    const initialResult = await client.query(
      `INSERT INTO meter_readings (meter_id, reading_date, value, note)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [newMeter.id, changeDate, newInitialReading, note || "Anfangsstand beim Zählerwechsel"],
    );
    await client.query(
      `INSERT INTO meter_changes
        (household_id, measurement_channel_id, change_date, old_meter_id, new_meter_id, old_final_reading_id, new_initial_reading_id, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [oldMeter.household_id, oldMeter.measurement_channel_id, changeDate, oldMeterId, newMeter.id, oldFinalId, initialResult.rows[0].id, note || null],
    );
    await client.query(
      `INSERT INTO activity_log (household_id, entity_type, entity_id, action, description)
       VALUES ($1, 'meter_change', $2, 'created', $3)`,
      [oldMeter.household_id, newMeter.id, `Zählerwechsel für ${oldMeter.channel_name} dokumentiert.`],
    );
    await client.query("COMMIT");
    return NextResponse.json({ meter: newMeter, changeDate }, { status: 201 });
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const dbError = error as { code?: string };
    if (dbError?.code === "23505") return NextResponse.json({ message: "Für diese Zählerart besteht bereits ein aktiver Zähler oder ein Zählerwechsel-Eintrag." }, { status: 409 });
    console.error("[meter-change] create failed", error);
    return NextResponse.json({ message: "Zählerwechsel konnte nicht gespeichert werden." }, { status: 500 });
  } finally {
    client.release();
  }
}
