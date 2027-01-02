import { NextResponse } from "next/server";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pool = getDatabasePool();
    const result = await pool.query<{
      database_name: string;
      household_count: number;
      migration_count: number;
      table_count: number;
    }>(`
      SELECT
        current_database() AS database_name,
        (SELECT count(*)::int FROM public.households) AS household_count,
        (SELECT count(*)::int FROM public.schema_migrations) AS migration_count,
        (
          SELECT count(*)::int
          FROM information_schema.tables
          WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
        ) AS table_count
    `);

    return NextResponse.json({
      status: "ok",
      database: result.rows[0].database_name,
      householdCount: result.rows[0].household_count,
      migrationCount: result.rows[0].migration_count,
      tableCount: result.rows[0].table_count,
      checkedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const dbError = error as {
      name?: unknown;
      code?: unknown;
      message?: unknown;
    };

    // Log diagnostic details only on the server. Never return them to the client.
    console.error("[database-healthcheck] Database query failed", {
      name: typeof dbError?.name === "string" ? dbError.name : "UnknownError",
      code: typeof dbError?.code === "string" ? dbError.code : undefined,
      message:
        typeof dbError?.message === "string"
          ? dbError.message
          : "No error message available",
    });

    return NextResponse.json(
      {
        status: "error",
        message: "Die Datenbankverbindung konnte nicht hergestellt werden.",
      },
      { status: 503 },
    );
  }
}
