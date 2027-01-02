import { NextResponse } from "next/server";
import { getDatabasePool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Reading = { meter_id: string; channel_id: string; reading_date: string; value: string };
type Tariff = {
  tariff_type: string; valid_from: string; valid_to: string | null;
  work_price_ct_per_kwh: string | null; monthly_base_price_eur: string | null;
  feed_in_price_ct_per_kwh: string | null; calorific_value: string | null; condition_number: string | null;
  drinking_water_price_eur_per_m3: string | null; wastewater_price_eur_per_m3: string | null;
  drinking_water_base_price_eur_month: string | null; wastewater_base_price_eur_month: string | null;
};
const DAY = 86400000;
const ms = (date: string) => new Date(date.slice(0, 10) + "T00:00:00Z").getTime();
const monthStart = (key: string) => key + "-01";
const nextMonth = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
};
const daysInMonth = (key: string) => (ms(nextMonth(key)) - ms(monthStart(key))) / DAY;
const round = (n: number, d = 2) => Number(n.toFixed(d));
function todayBerlin() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return get("year") + "-" + get("month") + "-" + get("day");
}

export async function GET() {
  try {
    const pool = getDatabasePool();
    const [readingResult, tariffResult] = await Promise.all([
      pool.query<Reading>(`
        SELECT r.meter_id, c.id AS channel_id, r.reading_date::text AS reading_date, r.value::text AS value
        FROM meter_readings r JOIN meters m ON m.id = r.meter_id
        JOIN measurement_channels c ON c.id = m.measurement_channel_id
        WHERE m.household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1)
          AND r.status <> 'void'
        ORDER BY r.meter_id, r.reading_date
      `),
      pool.query<Tariff>(`
        SELECT tariff_type, valid_from::text AS valid_from, valid_to::text AS valid_to,
          work_price_ct_per_kwh::text, monthly_base_price_eur::text, feed_in_price_ct_per_kwh::text,
          calorific_value::text, condition_number::text, drinking_water_price_eur_per_m3::text,
          wastewater_price_eur_per_m3::text, drinking_water_base_price_eur_month::text,
          wastewater_base_price_eur_month::text
        FROM tariffs WHERE household_id = (SELECT id FROM households ORDER BY created_at LIMIT 1)
      `),
    ]);
    const today = todayBerlin();
    const latestReadingDate = readingResult.rows.reduce<string | null>((latest, row) => !latest || row.reading_date > latest ? row.reading_date : latest, null);
    // Der Zeitraum wird zunächst um den Monat des letzten Zählerstands aufgebaut.
    const anchorMonth = latestReadingDate?.slice(0, 7) ?? today.slice(0, 7);
    const [year, month] = anchorMonth.split("-").map(Number);
    const keys = Array.from({ length: 6 }, (_, i) =>
      new Date(Date.UTC(year, month - 1 - (5 - i), 1)).toISOString().slice(0, 7));
    const totals: Record<string, Record<string, number>> = Object.fromEntries(keys.map((k) => [k, {}]));
    const estimated: Record<string, boolean> = {};
    const byMeter = new Map<string, Reading[]>();
    for (const row of readingResult.rows) byMeter.set(row.meter_id, [...(byMeter.get(row.meter_id) ?? []), row]);
    // Der gesamte Verbrauch zwischen zwei Ablesungen wird dem Monat der späteren
    // Ablesung zugeordnet. Es findet keine zeitanteilige Verteilung auf andere Monate statt.
    for (const rows of byMeter.values()) {
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i - 1], b = rows[i];
        const delta = Number(b.value) - Number(a.value);
        const month = b.reading_date.slice(0, 7);
        if (!Number.isFinite(delta) || delta < 0 || !Object.prototype.hasOwnProperty.call(totals, month)) continue;
        totals[month][b.channel_id] = (totals[month][b.channel_id] ?? 0) + delta;
      }
    }
    // Für die Dashboard-Kacheln den jüngsten Monat verwenden, in dem die drei
    // Stromkanäle gemeinsam aus Zählerstands-Differenzen berechnet werden können.
    // Ein einzelner neuerer Zählerstand darf keinen ansonsten vollständigen Monat verdrängen.
    const currentMonth = [...keys].reverse().find((key) =>
      ["pv_generation", "grid_feed_in", "grid_import"].every((channel) =>
        Object.prototype.hasOwnProperty.call(totals[key], channel),
      ),
    ) ?? anchorMonth;
    const current = totals[currentMonth] ?? {};
    const val = (key: string, source = current) => source[key] ?? 0;
    const pv = val("pv_generation"), feed = val("grid_feed_in"), grid = val("grid_import");
    const hasChannel = (id: string) => Object.prototype.hasOwnProperty.call(current, id);
    const household = hasChannel("pv_generation") && hasChannel("grid_feed_in") && hasChannel("grid_import") ? Math.max(0, pv - feed + grid) : null;
    const self = hasChannel("pv_generation") && hasChannel("grid_feed_in") ? Math.max(0, pv - feed) : null;
    const autonomy = household !== null && household > 0 ? Math.max(0, Math.min(100, (household - grid) / household * 100)) : null;
    const periodStart = monthStart(currentMonth);
    const periodEnd = nextMonth(currentMonth);
    const tariff = (type: string) => tariffResult.rows
      .filter((t) => t.tariff_type === type && t.valid_from < periodEnd && (!t.valid_to || t.valid_to >= periodStart))
      .sort((a, b) => b.valid_from.localeCompare(a.valid_from))[0];
    // Für abgeschlossene Ablesemonate wird die volle monatliche Grundgebühr angesetzt.
    const fraction = 1;
    const electricity = tariff("electricity"), gasTariff = tariff("gas"), waterTariff = tariff("water");
    const electricityCost = electricity && household !== null ? household * Number(electricity.work_price_ct_per_kwh) / 100 +
      Number(electricity.monthly_base_price_eur) * fraction : null;
    const gasKwh = gasTariff && hasChannel("gas") ? val("gas") * Number(gasTariff.calorific_value) * Number(gasTariff.condition_number) : null;
    const gasCost = gasTariff && gasKwh !== null ? gasKwh * Number(gasTariff.work_price_ct_per_kwh) / 100 +
      Number(gasTariff.monthly_base_price_eur) * fraction : null;
    const waterCost = waterTariff && hasChannel("water") ? val("water") * (Number(waterTariff.drinking_water_price_eur_per_m3) +
      Number(waterTariff.wastewater_price_eur_per_m3)) +
      (Number(waterTariff.drinking_water_base_price_eur_month) + Number(waterTariff.wastewater_base_price_eur_month)) * fraction : null;
    const revenue = electricity && hasChannel("grid_feed_in") ? feed * Number(electricity.feed_in_price_ct_per_kwh) / 100 : null;
    const allCosts = electricityCost !== null && gasCost !== null && waterCost !== null;
    return NextResponse.json({
      period: currentMonth,
      periodLabel: new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(currentMonth + "-15T12:00:00Z")),
      asOf: latestReadingDate, estimated: estimated[currentMonth] ?? false,
      cards: { electricity: household === null ? null : round(household), pv: hasChannel("pv_generation") ? round(pv) : null, gas: hasChannel("gas") ? round(val("gas"), 3) : null, water: hasChannel("water") ? round(val("water"), 3) : null },
      chart: keys.map((key) => ({ month: new Intl.DateTimeFormat("de-DE", { month: "short", timeZone: "UTC" }).format(new Date(key + "-15T00:00:00Z")).replace(".", ""), pv: round(val("pv_generation", totals[key])), grid: round(val("grid_import", totals[key])), estimated: estimated[key] ?? false })),
      pv: { selfConsumption: self === null ? null : round(self), selfConsumptionRatio: self !== null && pv > 0 ? round(self / pv * 100, 1) : null,
        autonomy: autonomy === null ? null : round(autonomy, 1),
        batteryDischarge: hasChannel("battery_discharge") ? round(val("battery_discharge")) : null, feedIn: hasChannel("grid_feed_in") ? round(feed) : null },
      costs: { total: allCosts ? round(electricityCost! + gasCost! + waterCost!) : null,
        electricity: electricityCost === null ? null : round(electricityCost), gas: gasCost === null ? null : round(gasCost),
        water: waterCost === null ? null : round(waterCost), feedInRevenue: revenue === null ? null : round(revenue) },
      dataAvailable: readingResult.rows.length > 0,
    });
  } catch (error) {
    console.error("[dashboard] data load failed", error);
    return NextResponse.json({ message: "Dashboard-Daten konnten nicht geladen werden." }, { status: 500 });
  }
}
