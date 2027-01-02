import { NextRequest, NextResponse } from "next/server";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const meterNumber = typeof body?.meterNumber === "string" ? body.meterNumber.trim() : null;
  const notes = typeof body?.notes === "string" ? body.notes.trim() : null;

  if (!/^[0-9a-f-]{36}$/i.test(id) || !name) {
    return NextResponse.json({ message: "Bitte eine gültige Zähler-ID und Bezeichnung angeben." }, { status: 400 });
  }
  try {
    const pool = getDatabasePool();
    const result = await pool.query(
      `UPDATE meters SET name = $2, meter_number = $3, notes = $4, updated_at = now()
       WHERE id = $1 AND household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1)
       RETURNING id, name, meter_number, installed_on, removed_on, notes`,
      [id, name, meterNumber || null, notes || null],
    );
    if (!result.rowCount) return NextResponse.json({ message: "Zähler nicht gefunden." }, { status: 404 });
    return NextResponse.json({ meter: result.rows[0] });
  } catch (error) {
    console.error("[meters] update failed", error);
    return NextResponse.json({ message: "Zähler konnte nicht gespeichert werden." }, { status: 500 });
  }
}
