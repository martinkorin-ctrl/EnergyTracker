"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MobileNavigation from "../components/mobile-navigation";

type Meter = {
  id: string; name: string; meter_number: string | null; installed_on: string; removed_on: string | null;
  initial_reading: string | null; notes: string | null; measurement_channel_id: string;
  channel_name: string; category: string; unit: string; latest_reading_date: string | null; latest_reading_value: string | null;
};
type Reading = { id: string; reading_date: string; value: string; status: string; note: string | null };
type ConsumptionInterval = {
  from: string; to: string; consumption: number; days: number; dailyAverage: number;
};
type Channel = { id: string; name: string; category: string; unit: string };

const channels: Channel[] = [
  { id: "grid_import", name: "Strom – Netzbezug", category: "electricity", unit: "kWh" },
  { id: "grid_feed_in", name: "Strom – Einspeisung", category: "electricity", unit: "kWh" },
  { id: "pv_generation", name: "PV-Erzeugung", category: "pv", unit: "kWh" },
  { id: "battery_discharge", name: "Batterieentladung", category: "battery", unit: "kWh" },
  { id: "gas", name: "Gas", category: "gas", unit: "m³" },
  { id: "water", name: "Wasser", category: "water", unit: "m³" },
];
const today = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const formatDate = (value: string | null) => {
  if (!value) return "–";
  // PostgreSQL DATE values normally arrive as YYYY-MM-DD; tolerate ISO timestamps too.
  const date = /^\\d{4}-\\d{2}-\\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : new Date(value);
  if (Number.isNaN(date.getTime())) return "–";
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeZone: "UTC" }).format(date);
};
const formatNumber = (value: number, maximumFractionDigits = 3) =>
  new Intl.NumberFormat("de-DE", { maximumFractionDigits }).format(value);
const daysBetween = (start: string, end: string) => {
  const startTime = new Date(`${start.slice(0, 10)}T00:00:00Z`).getTime();
  const endTime = new Date(`${end.slice(0, 10)}T00:00:00Z`).getTime();
  return Math.round((endTime - startTime) / 86400000);
};
const formatValue = (value: string | null, unit: string) => value === null
  ? "Noch kein Stand"
  : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 3 }).format(Number(value))} ${unit}`;
async function readError(response: Response) {
  const data = await response.json().catch(() => ({}));
  return data.message || "Die Anfrage konnte nicht verarbeitet werden.";
}

export default function MeterManagementPage() {
  const [meters, setMeters] = useState<Meter[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showChange, setShowChange] = useState(false);
  const [editingReadingId, setEditingReadingId] = useState<string | null>(null);
  const selectedMeter = useMemo(() => meters.find((meter) => meter.id === selectedId) ?? null, [meters, selectedId]);
  const consumptionIntervals = useMemo<ConsumptionInterval[]>(() => {
    const chronological = [...readings].sort((a, b) => a.reading_date.localeCompare(b.reading_date));
    return chronological.slice(1).map((current, index) => {
      const previous = chronological[index];
      const days = daysBetween(previous.reading_date, current.reading_date);
      const consumption = Number(current.value) - Number(previous.value);
      return {
        from: previous.reading_date,
        to: current.reading_date,
        consumption,
        days,
        dailyAverage: days > 0 ? consumption / days : 0,
      };
    }).reverse();
  }, [readings]);

  const loadMeters = useCallback(async (preferredId?: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/meters", { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response));
      const data = await response.json();
      const items: Meter[] = data.meters ?? [];
      setMeters(items);
      setSelectedId((current) => {
        const candidate = preferredId || current;
        return items.some((item) => item.id === candidate) ? candidate : items[0]?.id ?? "";
      });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Zähler konnten nicht geladen werden.");
    } finally { setLoading(false); }
  }, []);

  const loadReadings = useCallback(async (meterId: string) => {
    if (!meterId) { setReadings([]); return; }
    try {
      const response = await fetch(`/api/meters/${meterId}/readings`, { cache: "no-store" });
      if (!response.ok) throw new Error(await readError(response));
      const data = await response.json();
      setReadings(data.readings ?? []);
    } catch (err) { setError(err instanceof Error ? err.message : "Historie konnte nicht geladen werden."); }
  }, []);

  useEffect(() => { void loadMeters(); }, [loadMeters]);
  useEffect(() => { void loadReadings(selectedId); }, [selectedId, loadReadings]);

  async function submitJson(url: string, method: string, payload: Record<string, unknown>, successMessage: string, preferredId?: string) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error(await readError(response));
      const data = await response.json().catch(() => ({}));
      setNotice(successMessage);
      await loadMeters(preferredId || data.meter?.id);
      if (preferredId || data.meter?.id) await loadReadings(preferredId || data.meter.id);
      setShowCreate(false); setShowEdit(false); setShowChange(false);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Speichern fehlgeschlagen.");
      return false;
    } finally { setBusy(false); }
  }

  async function createMeter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const ok = await submitJson("/api/meters", "POST", {
      name: form.get("name"), measurementChannelId: form.get("channel"), meterNumber: form.get("meterNumber"),
      initialReading: form.get("initialReading"), notes: form.get("notes"),
    }, "Der Zähler wurde angelegt.");
    if (ok) formElement.reset();
  }
  async function saveMeter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selectedMeter) return;
    const form = new FormData(event.currentTarget);
    await submitJson(`/api/meters/${selectedMeter.id}`, "PATCH", {
      name: form.get("name"), meterNumber: form.get("meterNumber"), notes: form.get("notes"),
    }, "Die Zählerdaten wurden gespeichert.", selectedMeter.id);
  }
  async function addReading(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selectedMeter) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const ok = await submitJson(`/api/meters/${selectedMeter.id}/readings`, "POST", {
      readingDate: form.get("readingDate"), value: form.get("value"), note: form.get("note"),
    }, "Der Zählerstand wurde gespeichert.", selectedMeter.id);
    if (ok) formElement.reset();
  }
  async function saveReading(event: FormEvent<HTMLFormElement>, readingId: string) {
    event.preventDefault(); if (!selectedMeter) return;
    const form = new FormData(event.currentTarget);
    const ok = await submitJson(`/api/meters/${selectedMeter.id}/readings/${readingId}`, "PATCH", {
      readingDate: form.get("readingDate"), value: form.get("value"), note: form.get("note"), reason: form.get("reason"),
    }, "Der Zählerstand wurde korrigiert.", selectedMeter.id);
    if (ok) setEditingReadingId(null);
  }
  async function changeMeter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selectedMeter) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const ok = await submitJson("/api/meters/change", "POST", {
      oldMeterId: selectedMeter.id, changeDate: form.get("changeDate"), oldFinalReading: form.get("oldFinalReading"),
      newMeterName: form.get("newMeterName"), newMeterNumber: form.get("newMeterNumber"),
      newInitialReading: form.get("newInitialReading"), note: form.get("note"),
    }, "Der Zählerwechsel wurde dokumentiert.");
    if (ok) formElement.reset();
  }

  const activeMeters = meters.filter((meter) => !meter.removed_on);
  const oldMeters = meters.filter((meter) => meter.removed_on);
  return (
    <main className="meter-page">
      <header className="meter-topbar">
        <MobileNavigation />
        <Link href="/" className="meter-brand"><span className="meter-brand-mark">⚡</span><strong>EnergyTracker</strong></Link>
        <Link href="/" className="meter-back">← Zurück zum Dashboard</Link>
      </header>
      <div className="meter-content">
        <div className="meter-heading">
          <div><p className="meter-eyebrow">VERWALTUNG · MESSWERTE</p><h1>Zählerstände</h1><p>Verwalte deine Zähler und erfasse neue Messwerte.</p></div>
          <button className="meter-primary" onClick={() => { setShowCreate((value) => !value); setShowEdit(false); setShowChange(false); }}>+ Zähler anlegen</button>
        </div>

        {error && <div className="meter-alert error" role="alert">{error}</div>}
        {notice && <div className="meter-alert success" role="status">{notice}</div>}

        {showCreate && <section className="meter-panel">
          <div className="meter-panel-heading"><div><span className="meter-eyebrow">NEUER EINTRAG</span><h2>Zähler anlegen</h2></div><button className="meter-quiet" onClick={() => setShowCreate(false)}>Schließen</button></div>
          <form className="meter-form" onSubmit={createMeter}>
            <label>Zählerart<select name="channel" required defaultValue=""><option value="" disabled>Bitte auswählen</option>{channels.filter((channel) => !activeMeters.some((meter) => meter.measurement_channel_id === channel.id)).map((channel) => <option key={channel.id} value={channel.id}>{channel.name}</option>)}</select></label>
            <label>Bezeichnung<input name="name" required placeholder="z. B. Hauptzähler" /></label>
            <label>Zählernummer<input name="meterNumber" placeholder="Optional" /></label>
            <label>Anfangsstand <span className="meter-muted">(optional)</span><input name="initialReading" type="number" min="0" step="0.001" placeholder="z. B. 0" /></label>
            <label className="meter-wide">Notiz<input name="notes" placeholder="Optionale Informationen" /></label>
            <div className="meter-form-actions"><button className="meter-primary" disabled={busy}>{busy ? "Speichert …" : "Zähler speichern"}</button></div>
          </form>
        </section>}

        <section className="meter-summary">
          <div><span>Aktive Zähler</span><strong>{activeMeters.length}</strong></div>
          <div><span>Zähler mit Messwerten</span><strong>{meters.filter((meter) => meter.latest_reading_date).length}</strong></div>
          <div><span>Dokumentierte Altzähler</span><strong>{oldMeters.length}</strong></div>
        </section>

        <section className="meter-panel">
          <div className="meter-panel-heading"><div><span className="meter-eyebrow">DEIN HAUSHALT</span><h2>Deine Zähler</h2></div><span className="meter-count">{activeMeters.length} aktiv</span></div>
          {loading ? <p className="meter-empty">Zähler werden geladen …</p> : activeMeters.length === 0 ? (
            <div className="meter-empty"><strong>Noch keine Zähler angelegt</strong><span>Lege deinen ersten Zähler an, um Messwerte erfassen zu können.</span></div>
          ) : <div className="meter-list">
            {activeMeters.map((meter) => <button key={meter.id} className={`meter-row ${selectedId === meter.id ? "selected" : ""}`} onClick={() => { setSelectedId(meter.id); setShowEdit(false); setShowChange(false); }}>
              <span className={`meter-symbol ${meter.category}`}>{meter.category === "gas" ? "G" : meter.category === "water" ? "W" : meter.category === "pv" ? "☀" : meter.category === "battery" ? "B" : "⚡"}</span>
              <span className="meter-row-main"><strong>{meter.name}</strong><small>{meter.channel_name}{meter.meter_number ? ` · Nr. ${meter.meter_number}` : ""}</small></span>
              <span className="meter-row-reading"><strong>{formatValue(meter.latest_reading_value, meter.unit)}</strong><small>{meter.latest_reading_date ? formatDate(meter.latest_reading_date) : "Noch keine Messung"}</small></span>
              <span className="meter-chevron">›</span>
            </button>)}
          </div>}
        </section>

        {selectedMeter && <>
          <section className="meter-panel">
            <div className="meter-panel-heading">
              <div><span className="meter-eyebrow">ZÄHLERDETAILS</span><h2>{selectedMeter.name}</h2><p className="meter-subtitle">{selectedMeter.channel_name}</p></div>
              <div className="meter-inline-actions">
                <button className="meter-secondary" onClick={() => { setShowEdit((value) => !value); setShowChange(false); }}>Bearbeiten</button>
                <button className="meter-secondary" onClick={() => { setShowChange((value) => !value); setShowEdit(false); }}>Zählerwechsel</button>
              </div>
            </div>
            {showEdit && <form className="meter-form compact" onSubmit={saveMeter}>
              <label>Bezeichnung<input name="name" required defaultValue={selectedMeter.name} /></label>
              <label>Zählernummer<input name="meterNumber" defaultValue={selectedMeter.meter_number ?? ""} /></label>
              <label className="meter-wide">Notiz<input name="notes" defaultValue={selectedMeter.notes ?? ""} /></label>
              <div className="meter-form-actions"><button className="meter-primary" disabled={busy}>Änderungen speichern</button></div>
            </form>}
            {showChange && <form className="meter-form compact" onSubmit={changeMeter}>
              <div className="meter-wide meter-info">Der alte Zähler erhält seinen Abschlussstand. Der neue Zähler beginnt am selben Datum mit seinem Anfangsstand.</div>
              <label>Wechseldatum<input name="changeDate" type="date" required defaultValue={today()} /></label>
              <label>Abschlussstand alter Zähler ({selectedMeter.unit})<input name="oldFinalReading" type="number" min="0" step="0.001" required defaultValue={selectedMeter.latest_reading_value ?? ""} /></label>
              <label>Bezeichnung neuer Zähler<input name="newMeterName" required defaultValue={selectedMeter.name} /></label>
              <label>Neue Zählernummer<input name="newMeterNumber" placeholder="Optional" /></label>
              <label>Anfangsstand neuer Zähler ({selectedMeter.unit})<input name="newInitialReading" type="number" min="0" step="0.001" defaultValue="0" /></label>
              <label>Notiz<input name="note" placeholder="Optional" /></label>
              <div className="meter-form-actions"><button className="meter-primary" disabled={busy}>{busy ? "Speichert …" : "Zählerwechsel speichern"}</button></div>
            </form>}
          </section>

          <section className="meter-panel">
            <div className="meter-panel-heading"><div><span className="meter-eyebrow">MESSWERTE</span><h2>Zählerstand erfassen</h2></div></div>
            <form className="meter-form reading-form" onSubmit={addReading}>
              <label>Ablesedatum<input name="readingDate" type="date" required defaultValue={today()} /></label>
              <label>Zählerstand ({selectedMeter.unit})<input name="value" type="number" min="0" step="0.001" required placeholder="Aktueller Stand" /></label>
              <label>Notiz<input name="note" placeholder="Optional" /></label>
              <div className="meter-form-actions"><button className="meter-primary" disabled={busy}>{busy ? "Speichert …" : "Zählerstand speichern"}</button></div>
            </form>
          </section>

          <section className="meter-panel">
            <div className="meter-panel-heading"><div><span className="meter-eyebrow">VERLAUF</span><h2>Zählerstand-Historie</h2></div><span className="meter-count">{readings.length} Einträge</span></div>
            {readings.length === 0 ? <p className="meter-empty">Für diesen Zähler wurden noch keine Zählerstände erfasst.</p> : (
              <div className="reading-table-wrap"><table className="reading-table"><thead><tr><th>Ablesedatum</th><th>Zählerstand</th><th>Art</th><th>Notiz</th><th>Aktion</th></tr></thead><tbody>
                {readings.map((reading) => (
                  <>
                    <tr key={reading.id}>
                      <td>{formatDate(reading.reading_date)}</td>
                      <td><strong>{formatValue(reading.value, selectedMeter.unit)}</strong></td>
                      <td>{reading.status === "corrected" ? "Korrigiert" : "Manuell"}</td>
                      <td>{reading.note || "–"}</td>
                      <td><button className="meter-quiet" onClick={() => setEditingReadingId(editingReadingId === reading.id ? null : reading.id)}>{editingReadingId === reading.id ? "Schließen" : "Bearbeiten"}</button></td>
                    </tr>
                    {editingReadingId === reading.id && <tr><td colSpan={5}>
                      <form className="meter-form compact" onSubmit={(event) => saveReading(event, reading.id)}>
                        <label>Ablesedatum<input name="readingDate" type="date" required defaultValue={reading.reading_date.slice(0, 10)} /></label>
                        <label>Zählerstand ({selectedMeter.unit})<input name="value" type="number" min="0" step="0.001" required defaultValue={reading.value} /></label>
                        <label>Notiz<input name="note" defaultValue={reading.note ?? ""} /></label>
                        <label className="meter-wide">Grund der Korrektur<input name="reason" required minLength={3} placeholder="z. B. Zahlendreher bei der Eingabe" /></label>
                        <div className="meter-form-actions"><button className="meter-primary" disabled={busy}>{busy ? "Speichert …" : "Korrektur speichern"}</button></div>
                      </form>
                    </td></tr>}
                  </>
                ))}
              </tbody></table></div>
            )}
          </section>
          <section className="meter-panel">
            <div className="meter-panel-heading">
              <div><span className="meter-eyebrow">BERECHNETE WERTE</span><h2>Verbrauch zwischen den Zählerständen</h2></div>
              <span className="meter-count">{consumptionIntervals.length} Zeiträume</span>
            </div>
            {consumptionIntervals.length === 0 ? (
              <p className="meter-empty">Für eine Verbrauchsberechnung werden mindestens zwei Zählerstände benötigt.</p>
            ) : (
              <div className="reading-table-wrap">
                <table className="reading-table consumption-table">
                  <thead><tr><th>Zeitraum</th><th>Verbrauch</th><th>Tage</th><th>Ø pro Tag</th></tr></thead>
                  <tbody>
                    {consumptionIntervals.map((interval) => (
                      <tr key={`${interval.from}-${interval.to}`}>
                        <td>{formatDate(interval.from)} – {formatDate(interval.to)}</td>
                        <td><strong>{formatNumber(interval.consumption)} {selectedMeter.unit}</strong></td>
                        <td>{interval.days}</td>
                        <td>{formatNumber(interval.dailyAverage, 4)} {selectedMeter.unit}/Tag</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="meter-calculation-note">Berechnung: neuer Zählerstand minus vorheriger Zählerstand. Die Tagesdurchschnitte beziehen sich auf Kalendertage zwischen den Ablesungen.</p>
          </section>

        </>}

        {oldMeters.length > 0 && <section className="meter-panel">
          <div className="meter-panel-heading"><div><span className="meter-eyebrow">ARCHIV</span><h2>Ausgebaute Zähler</h2></div></div>
          <div className="meter-list archived">{oldMeters.map((meter) => <div key={meter.id} className="meter-row archived-row">
            <span className="meter-symbol muted">✓</span><span className="meter-row-main"><strong>{meter.name}</strong><small>{meter.channel_name}{meter.meter_number ? ` · Nr. ${meter.meter_number}` : ""}</small></span>
            <span className="meter-row-reading"><strong>Ausgebaut</strong><small>{formatDate(meter.removed_on)}</small></span>
          </div>)}</div>
        </section>}

        <footer className="meter-footer">EnergyTracker · Manuelle Zählererfassung · Alle Messwerte werden in deinem Haushalt gespeichert.</footer>
      </div>
    </main>
  );
}
