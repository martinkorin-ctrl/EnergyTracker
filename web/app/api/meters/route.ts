import { NextRequest, NextResponse } from "next/server";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const validDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export async function GET() {
  try {
    const pool = getDatabasePool();
    const result = await pool.query(`
      SELECT m.id, m.name, m.meter_number, m.installed_on, m.removed_on,
        m.initial_reading, m.notes, m.measurement_channel_id,
        c.name AS channel_name, c.category, c.unit,
        latest.reading_date AS latest_reading_date, latest.value AS latest_reading_value
      FROM meters m
      JOIN measurement_channels c ON c.id = m.measurement_channel_id
      LEFT JOIN LATERAL (
        SELECT reading_date, value FROM meter_readings
        WHERE meter_id = m.id AND status <> 'void'
        ORDER BY reading_date DESC LIMIT 1
      ) latest ON true
      WHERE m.household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1)
      ORDER BY c.sort_order, m.installed_on DESC
    `);
    return NextResponse.json({ meters: result.rows });
  } catch (error) {
    console.error("[meters] list failed", error);
    return NextResponse.json({ message: "Zähler konnten nicht geladen werden." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const channelId = typeof body?.measurementChannelId === "string" ? body.measurementChannelId : "";
  const installedOn = validDate(body?.installedOn) ? body.installedOn : new Date().toISOString().slice(0, 10);
  const meterNumber = typeof body?.meterNumber === "string" ? body.meterNumber.trim() : null;
  const notes = typeof body?.notes === "string" ? body.notes.trim() : null;
  const initialReading = body?.initialReading === "" || body?.initialReading == null ? null : Number(body.initialReading);

  if (!name || !channelId ||
      (initialReading !== null && (!Number.isFinite(initialReading) || initialReading < 0))) {
    return NextResponse.json({ message: "Bitte Bezeichnung und Zählerart angeben. Der Anfangsstand darf nicht negativ sein." }, { status: 400 });
  }

  const pool = getDatabasePool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const household = await client.query("SELECT id FROM households ORDER BY created_at LIMIT 1");
    if (!household.rowCount) throw new Error("Kein Haushalt eingerichtet.");
    const channel = await client.query("SELECT id FROM measurement_channels WHERE id = $1", [channelId]);
    if (!channel.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Unbekannte Zählerart." }, { status: 400 });
    }
    const inserted = await client.query(
      `INSERT INTO meters (household_id, measurement_channel_id, name, meter_number, installed_on, initial_reading, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, meter_number, installed_on, measurement_channel_id`,
      [household.rows[0].id, channelId, name, meterNumber || null, installedOn, initialReading, notes || null],
    );
    const meter = inserted.rows[0];
    if (initialReading !== null) {
      await client.query("INSERT INTO meter_readings (meter_id, reading_date, value) VALUES ($1, $2, $3)", [meter.id, installedOn, initialReading]);
    }
    await client.query(
      `INSERT INTO activity_log (household_id, entity_type, entity_id, action, description)
       VALUES ($1, 'meter', $2, 'created', $3)`,
      [household.rows[0].id, meter.id, `Zähler „${name}“ angelegt.`],
    );
    await client.query("COMMIT");
    return NextResponse.json({ meter }, { status: 201 });
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const dbError = error as { code?: string };
    if (dbError?.code === "23505") return NextResponse.json({ message: "Für diese Zählerart existiert bereits ein aktiver Zähler. Bitte nutze die Funktion „Zählerwechsel“." }, { status: 409 });
    console.error("[meters] create failed", error);
    return NextResponse.json({ message: "Zähler konnte nicht angelegt werden." }, { status: 500 });
  } finally {
    client.release();
  }
}
