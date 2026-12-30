import { NextRequest, NextResponse } from "next/server";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
const validDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export async function GET(_request: NextRequest, context: Context) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ message: "Ungültige Zähler-ID." }, { status: 400 });
  try {
    const pool = getDatabasePool();
    const meter = await pool.query(
      `SELECT m.id, m.name, m.measurement_channel_id, c.name AS channel_name, c.unit
       FROM meters m JOIN measurement_channels c ON c.id = m.measurement_channel_id
       WHERE m.id = $1 AND m.household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1)`,
      [id],
    );
    if (!meter.rowCount) return NextResponse.json({ message: "Zähler nicht gefunden." }, { status: 404 });
    const readings = await pool.query(
      `SELECT id, reading_date, value, status, source, note, created_at
       FROM meter_readings WHERE meter_id = $1 AND status <> 'void'
       ORDER BY reading_date DESC`,
      [id],
    );
    return NextResponse.json({ meter: meter.rows[0], readings: readings.rows });
  } catch (error) {
    console.error("[meter-readings] list failed", error);
    return NextResponse.json({ message: "Zählerstände konnten nicht geladen werden." }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const readingDate = body?.readingDate;
  const value = Number(body?.value);
  const note = typeof body?.note === "string" ? body.note.trim() : null;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !validDate(readingDate) ||
      body?.value === "" || !Number.isFinite(value) || value < 0) {
    return NextResponse.json({ message: "Bitte ein gültiges Datum und einen nicht negativen Zählerstand eingeben." }, { status: 400 });
  }

  const pool = getDatabasePool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const meterResult = await client.query(
      `SELECT m.id, m.household_id, m.installed_on, m.removed_on, m.name
       FROM meters m WHERE m.id = $1
       AND m.household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1)
       FOR UPDATE`,
      [id],
    );
    if (!meterResult.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Zähler nicht gefunden." }, { status: 404 });
    }
    const meter = meterResult.rows[0];
    if (readingDate < meter.installed_on || (meter.removed_on && readingDate > meter.removed_on)) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Das Datum liegt außerhalb der Einsatzzeit dieses Zählers." }, { status: 400 });
    }
    const neighbours = await client.query(
      `SELECT
        (SELECT value FROM meter_readings WHERE meter_id = $1 AND status <> 'void' AND reading_date < $2 ORDER BY reading_date DESC LIMIT 1) AS previous_value,
        (SELECT value FROM meter_readings WHERE meter_id = $1 AND status <> 'void' AND reading_date > $2 ORDER BY reading_date ASC LIMIT 1) AS next_value,
        EXISTS(SELECT 1 FROM meter_readings WHERE meter_id = $1 AND status <> 'void' AND reading_date = $2) AS date_exists`,
      [id, readingDate],
    );
    const neighbour = neighbours.rows[0];
    if (neighbour.date_exists) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Für diesen Zähler ist an diesem Datum bereits ein Zählerstand vorhanden." }, { status: 409 });
    }
    if (neighbour.previous_value !== null && value < Number(neighbour.previous_value)) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Der neue Zählerstand ist kleiner als der vorherige. Bitte prüfe den Wert oder dokumentiere einen Zählerwechsel." }, { status: 400 });
    }
    if (neighbour.next_value !== null && value > Number(neighbour.next_value)) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Der Wert liegt über einem späteren Zählerstand. Bitte prüfe das Datum oder den Messwert." }, { status: 400 });
    }
    const inserted = await client.query(
      `INSERT INTO meter_readings (meter_id, reading_date, value, note)
       VALUES ($1, $2, $3, $4) RETURNING id, reading_date, value, status, source, note, created_at`,
      [id, readingDate, value, note || null],
    );
    await client.query(
      `INSERT INTO activity_log (household_id, entity_type, entity_id, action, description)
       VALUES ($1, 'meter_reading', $2, 'created', $3)`,
      [meter.household_id, inserted.rows[0].id, `Zählerstand für „${meter.name}“ erfasst.`],
    );
    await client.query("COMMIT");
    return NextResponse.json({ reading: inserted.rows[0] }, { status: 201 });
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const dbError = error as { code?: string };
    if (dbError?.code === "23505") return NextResponse.json({ message: "Für dieses Datum existiert bereits ein Zählerstand." }, { status: 409 });
    console.error("[meter-readings] create failed", error);
    return NextResponse.json({ message: "Zählerstand konnte nicht gespeichert werden." }, { status: 500 });
  } finally {
    client.release();
  }
}
