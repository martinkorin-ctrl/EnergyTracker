"use client";
import { useEffect, useState } from "react";
import MobileNavigation from "./components/mobile-navigation";

type DashboardData = {
  periodLabel: string; asOf: string | null; estimated: boolean; dataAvailable: boolean;
  cards: { electricity: number | null; pv: number | null; gas: number | null; water: number | null };
  chart: { month: string; pv: number; grid: number; estimated: boolean }[];
  pv: { selfConsumption: number | null; selfConsumptionRatio: number | null; autonomy: number | null; batteryDischarge: number | null; feedIn: number | null };
  costs: { total: number | null; electricity: number | null; gas: number | null; water: number | null; feedInRevenue: number | null };
};
const number = (value: number, digits = 1) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: digits }).format(value);
const euro = (value: number | null) => value === null ? "–" : new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(value);

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    bolt: <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    flame: <path d="M12 22c4.2 0 7-2.8 7-6.7 0-3.1-1.8-5.3-4.3-8.3.1 2.5-1.1 3.8-2.2 4.4C12.8 7.1 10.8 4 8.1 2 8.7 6.7 5 9.2 5 14.8 5 19 7.8 22 12 22Z" />,
    droplet: <path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7Z" />,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
    sliders: <><path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
  };
  return <svg {...common}>{paths[name] ?? paths.grid}</svg>;
}

function SectionTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: string }) {
  return (
    <div className="section-heading">
      <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>
      {action ? <a className="text-link" href="#bereiche">{action}<Icon name="chevron" size={15} /></a> : null}
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async (response) => { if (!response.ok) throw new Error("Dashboard-Daten konnten nicht geladen werden."); return response.json(); })
      .then((result: DashboardData) => setData(result))
      .catch((error: unknown) => setLoadError(error instanceof Error ? error.message : "Laden fehlgeschlagen."));
  }, []);
  const chartMax = Math.max(1, ...(data?.chart.flatMap((item) => [item.pv, item.grid]) ?? [1]));
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="EnergyTracker Startseite">
          <span className="brand-mark"><Icon name="bolt" size={22} /></span>
          <span><strong>EnergyTracker</strong><small>HAUSHALTSÜBERSICHT</small></span>
        </a>
        <div className="nav-label">ÜBERSICHT</div>
        <nav className="main-nav" aria-label="Hauptnavigation">
          <a className="nav-item active" href="#"><Icon name="grid" /><span>Dashboard</span></a>
          <a className="nav-item" href="#bereiche"><Icon name="bolt" /><span>Energien</span></a>
          <a className="nav-item" href="#pv"><Icon name="sun" /><span>PV-Anlage</span></a>
          <a className="nav-item" href="#auswertung"><Icon name="chart" /><span>Auswertungen</span></a>
        </nav>
        <div className="nav-label nav-label-spaced">VERWALTUNG</div>
        <nav className="main-nav" aria-label="Verwaltung">
          <a className="nav-item" href="#bereiche"><Icon name="sliders" /><span>Tarife</span></a>
          <a className="nav-item" href="/zaehlerstaende"><Icon name="calendar" /><span>Zählerstände</span></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-note"><span className="demo-dot" />Prototyp mit Beispieldaten</div>
          <div className="profile"><div className="avatar">ET</div><div><strong>Mein Haushalt</strong><small>Private Übersicht</small></div><span className="profile-menu">···</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <MobileNavigation />
          <div className="mobile-brand"><span className="brand-mark"><Icon name="bolt" size={18} /></span><strong>EnergyTracker</strong></div>
          <div className="breadcrumb">Übersicht <span>/</span> <strong>Dashboard</strong></div>
          <div className="topbar-right"><span className="live-indicator"><i />{data ? (data.estimated ? "Teilweise geschätzt" : "Messdaten") : "Lädt …"}</span><span className="period-button"><Icon name="calendar" size={16} />{data?.periodLabel ?? "Aktueller Monat"}</span></div>
        </header>

        <div className="dashboard">
          <section className="welcome-row">
            <div><p className="eyebrow">DATENSTAND {data?.asOf ? new Intl.DateTimeFormat("de-DE").format(new Date(data.asOf + "T12:00:00")) : "NOCH KEINE MESSDATEN"}</p><h1>Dein Energieüberblick</h1><p className="welcome-copy">Alle Verbräuche und Erträge deines Haushalts auf einen Blick.</p></div>
            <a className="primary-button" href="/zaehlerstaende"><span>＋</span> Zählerstand erfassen</a>
          </section>

          <section className="metric-grid" aria-label="Verbrauchsübersicht">
            {[
              { title: "Strom", value: data?.cards.electricity !== null && data?.cards.electricity !== undefined ? number(data.cards.electricity) : "–", unit: "kWh", detail: "Haushaltsverbrauch im Zeitraum", tone: "blue", icon: "bolt" },
              { title: "PV-Erzeugung", value: data?.cards.pv !== null && data?.cards.pv !== undefined ? number(data.cards.pv) : "–", unit: "kWh", detail: "Erzeugung im Zeitraum", tone: "green", icon: "sun" },
              { title: "Gas", value: data?.cards.gas !== null && data?.cards.gas !== undefined ? number(data.cards.gas, 3) : "–", unit: "m³", detail: "Verbrauch im Zeitraum", tone: "orange", icon: "flame" },
              { title: "Wasser", value: data?.cards.water !== null && data?.cards.water !== undefined ? number(data.cards.water, 3) : "–", unit: "m³", detail: "Verbrauch im Zeitraum", tone: "cyan", icon: "droplet" },
            ].map((card) => (
              <article className="metric-card" key={card.title}>
                <div className="metric-top"><span className={`metric-icon ${card.tone}`}><Icon name={card.icon} size={19} /></span><span className="metric-period">{data?.periodLabel?.toLocaleUpperCase("de-DE") ?? "–"}</span></div>
                <p className="metric-title">{card.title}</p>
                <div className="metric-value">{card.value}<span>{card.unit}</span></div>
                <p className="metric-detail">{card.detail}</p>
              </article>
            ))}
          </section>

          <section className="content-grid">
            <article className="panel chart-panel" id="auswertung">
              <SectionTitle eyebrow="ENERGIEVERLAUF" title="PV-Erzeugung & Netzbezug" action="Auswertung öffnen" />
              <div className="chart-legend"><span><i className="legend-pv" />PV-Erzeugung</span><span><i className="legend-grid" />Netzbezug</span><span className="chart-unit">kWh · Monatswerte</span></div>
              <div className="bar-chart" role="img" aria-label="Monatliche PV-Erzeugung und Netzbezug aus Zählerständen">
                <div className="y-labels"><span>100 %</span><span>75 %</span><span>50 %</span><span>25 %</span><span>0</span></div>
                <div className="plot">
                  <div className="grid-lines"><i /><i /><i /><i /><i /></div>
                  <div className="bars">{(data?.chart ?? []).map((item) => <div className="bar-group" key={item.month}><div className="bar-stack"><span className="bar pv-bar" style={{ height: `${item.pv / chartMax * 100}%` }} /><span className="bar grid-bar" style={{ height: `${item.grid / chartMax * 100}%` }} /></div><small>{item.month}</small></div>)}</div>
                </div>
              </div>
              <div className="chart-footnote">{loadError || (data?.chart.some((item) => item.estimated) ? "Monatsanteile zwischen Ablesungen werden zeitanteilig geschätzt." : "Die Grafik basiert auf den erfassten Zählerständen.")}</div>
            </article>

            <article className="panel cost-panel">
              <SectionTitle eyebrow="KOSTENÜBERSICHT" title="Deine Energiekosten" />
              <p className="cost-period">{data?.periodLabel ?? "Aktueller Monat"}</p>
              <div className="cost-total"><strong>{euro(data?.costs.total ?? null)}</strong><span>{data?.costs.total === null || data?.costs.total === undefined ? "Tarife für alle Energiebereiche erforderlich" : "Aus Verbrauch und hinterlegten Tarifen berechnet"}</span></div>
              <div className="cost-list">
                <div><span className="cost-name"><i className="cost-dot electricity" />Strom</span><strong>{euro(data?.costs.electricity ?? null)}</strong></div>
                <div><span className="cost-name"><i className="cost-dot gas" />Gas</span><strong>{euro(data?.costs.gas ?? null)}</strong></div>
                <div><span className="cost-name"><i className="cost-dot water" />Wasser</span><strong>{euro(data?.costs.water ?? null)}</strong></div>
              </div>
              <div className="feed-in"><span>Einspeiseerlöse separat</span><strong>{data?.costs.feedInRevenue === null || data?.costs.feedInRevenue === undefined ? "–" : "+ " + euro(data.costs.feedInRevenue)}</strong></div>
            </article>
          </section>

          <section className="panel pv-panel" id="pv">
            <SectionTitle eyebrow="PHOTOVOLTAIK" title="Deine PV-Anlage" action="Details ansehen" />
            <div className="pv-stats">
              <div className="pv-stat"><span>Eigenverbrauch</span><strong>{data?.pv.selfConsumption === null || data?.pv.selfConsumption === undefined ? "–" : number(data.pv.selfConsumption)} <small>kWh</small></strong><div className="progress-track"><i style={{ width: `${data?.pv.selfConsumptionRatio ?? 0}%` }} /></div><small>{data?.pv.selfConsumptionRatio === null || data?.pv.selfConsumptionRatio === undefined ? "Keine ausreichenden Messwerte" : number(data.pv.selfConsumptionRatio, 1) + " % der Erzeugung"}</small></div>
              <div className="pv-stat"><span>Autarkie</span><strong>{data?.pv.autonomy === null || data?.pv.autonomy === undefined ? "–" : number(data.pv.autonomy, 1)} <small>%</small></strong><div className="progress-track autonomy"><i style={{ width: `${data?.pv.autonomy ?? 0}%` }} /></div><small>Anteil am Haushaltsverbrauch</small></div>
              <div className="pv-stat"><span>Batterieentladung</span><strong>{data?.pv.batteryDischarge === null || data?.pv.batteryDischarge === undefined ? "–" : number(data.pv.batteryDischarge)} <small>kWh</small></strong><small className="stat-caption">Im ausgewählten Zeitraum</small></div>
              <div className="pv-stat"><span>Netzeinspeisung</span><strong>{data?.pv.feedIn === null || data?.pv.feedIn === undefined ? "–" : number(data.pv.feedIn)} <small>kWh</small></strong><small className="stat-caption">Im ausgewählten Zeitraum</small></div>
            </div>
          </section>

          <section className="areas-section" id="bereiche">
            <SectionTitle eyebrow="SCHNELLZUGRIFF" title="Deine Energiebereiche" />
            <div className="area-grid">
              <a className="area-card" href="#bereiche"><span className="area-icon blue"><Icon name="bolt" /></span><span><strong>Strom</strong><small>Netzbezug & Einspeisung</small></span><Icon name="chevron" size={17} /></a>
              <a className="area-card" href="#pv"><span className="area-icon green"><Icon name="sun" /></span><span><strong>Photovoltaik</strong><small>Erzeugung & Eigenverbrauch</small></span><Icon name="chevron" size={17} /></a>
              <a className="area-card" href="#bereiche"><span className="area-icon orange"><Icon name="flame" /></span><span><strong>Gas</strong><small>Zählerstand & Verbrauch</small></span><Icon name="chevron" size={17} /></a>
              <a className="area-card" href="#bereiche"><span className="area-icon cyan"><Icon name="droplet" /></span><span><strong>Wasser</strong><small>Zählerstand & Verbrauch</small></span><Icon name="chevron" size={17} /></a>
            </div>
          </section>
          <footer className="footer-note">EnergyTracker · Private Haushaltsübersicht <span>{data?.estimated ? "Zeitanteilig geschätzte Monatsanteile sind gekennzeichnet." : "Werte werden aus den gespeicherten Zählerständen berechnet."}</span></footer>
        </div>
      </main>
    </div>
  );
}
