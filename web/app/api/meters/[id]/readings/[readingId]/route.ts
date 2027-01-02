import { NextRequest, NextResponse } from "next/server";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string; readingId: string }> };
const validDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export async function PATCH(request: NextRequest, context: Context) {
  const { id, readingId } = await context.params;
  const body = await request.json().catch(() => null);
  const readingDate = body?.readingDate;
  const value = Number(body?.value);
  const note = typeof body?.note === "string" ? body.note.trim() : null;
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(readingId) ||
      !validDate(readingDate) || body?.value === "" || !Number.isFinite(value) || value < 0 || reason.length < 3) {
    return NextResponse.json({ message: "Bitte Datum, nicht negativen Zählerstand und einen Korrekturgrund (mindestens 3 Zeichen) angeben." }, { status: 400 });
  }
  const client = await getDatabasePool().connect();
  try {
    await client.query("BEGIN");
    const meterResult = await client.query("SELECT id, household_id, installed_on, removed_on, name FROM meters WHERE id = $1 AND household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1) FOR UPDATE", [id]);
    if (!meterResult.rowCount) { await client.query("ROLLBACK"); return NextResponse.json({ message: "Zähler nicht gefunden." }, { status: 404 }); }
    const meter = meterResult.rows[0];
    const readingResult = await client.query("SELECT id, reading_date, value, status, note FROM meter_readings WHERE id = $1 AND meter_id = $2 AND status <> 'void' FOR UPDATE", [readingId, id]);
    if (!readingResult.rowCount) { await client.query("ROLLBACK"); return NextResponse.json({ message: "Zählerstand nicht gefunden." }, { status: 404 }); }
    const old = readingResult.rows[0];
    if (readingDate < meter.installed_on || (meter.removed_on && readingDate > meter.removed_on)) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Das Datum liegt außerhalb der Einsatzzeit dieses Zählers." }, { status: 400 });
    }
    const neighbours = await client.query("SELECT (SELECT value FROM meter_readings WHERE meter_id = $1 AND id <> $2 AND status <> 'void' AND reading_date < $3 ORDER BY reading_date DESC LIMIT 1) AS previous_value, (SELECT value FROM meter_readings WHERE meter_id = $1 AND id <> $2 AND status <> 'void' AND reading_date > $3 ORDER BY reading_date ASC LIMIT 1) AS next_value, EXISTS(SELECT 1 FROM meter_readings WHERE meter_id = $1 AND id <> $2 AND status <> 'void' AND reading_date = $3) AS date_exists", [id, readingId, readingDate]);
    const neighbour = neighbours.rows[0];
    if (neighbour.date_exists) { await client.query("ROLLBACK"); return NextResponse.json({ message: "An diesem Datum existiert bereits ein anderer Zählerstand." }, { status: 409 }); }
    if ((neighbour.previous_value !== null && value < Number(neighbour.previous_value)) ||
        (neighbour.next_value !== null && value > Number(neighbour.next_value))) {
      await client.query("ROLLBACK");
      return NextResponse.json({ message: "Der korrigierte Stand muss zwischen dem vorherigen und dem nächsten Zählerstand liegen." }, { status: 400 });
    }
    await client.query("INSERT INTO meter_reading_changes (meter_reading_id, action, old_reading_date, new_reading_date, old_value, new_value, old_status, new_status, reason) VALUES ($1, 'updated', $2, $3, $4, $5, $6, 'corrected', $7)", [readingId, old.reading_date, readingDate, old.value, value, old.status, reason]);
    const updated = await client.query("UPDATE meter_readings SET reading_date = $2, value = $3, note = $4, status = 'corrected', updated_at = now() WHERE id = $1 RETURNING id, reading_date, value, status, note, created_at", [readingId, readingDate, value, note || null]);
    await client.query("INSERT INTO activity_log (household_id, entity_type, entity_id, action, description) VALUES ($1, 'meter_reading', $2, 'corrected', $3)", [meter.household_id, readingId, "Zählerstand für " + meter.name + " korrigiert: " + reason]);
    await client.query("COMMIT");
    return NextResponse.json({ reading: updated.rows[0], message: "Korrektur gespeichert." });
  } catch (error: unknown) {
    await client.query("ROLLBACK").catch(() => undefined);
    const dbError = error as { code?: string };
    if (dbError?.code === "23505") return NextResponse.json({ message: "Für dieses Datum existiert bereits ein Zählerstand." }, { status: 409 });
    console.error("[meter-reading] correction failed", error);
    return NextResponse.json({ message: "Zählerstand konnte nicht korrigiert werden." }, { status: 500 });
  } finally { client.release(); }
}