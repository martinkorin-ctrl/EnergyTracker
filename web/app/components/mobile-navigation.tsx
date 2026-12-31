export default function MobileNavigation() {
  return (
    <details className="mobile-menu">
      <summary aria-label="Menü öffnen">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <span>Menü</span>
      </summary>
      <nav aria-label="Mobile Navigation">
        <a href="/">Dashboard</a>
        <a href="/#bereiche">Energien</a>
        <a href="/#pv">PV-Anlage</a>
        <a href="/#auswertung">Auswertungen</a>
        <a href="/#bereiche">Tarife</a>
        <a href="/zaehlerstaende">Zählerstände</a>
      </nav>
    </details>
  );
}
