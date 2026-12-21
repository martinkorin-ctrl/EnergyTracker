# Technische Architektur

## Leitlinie

Die Anwendung soll modular aufgebaut werden. Fachlogik, Datenspeicherung, Benutzeroberfläche und externe Datenquellen werden voneinander getrennt.

## Vorgeschlagene logische Bereiche

- **Benutzeroberfläche:** Dashboard, Navigation, Eingabemasken und Diagramme.
- **Fachlogik:** Energieflüsse, Umrechnungen, Tarifberechnung und Kennzahlen.
- **Datenzugriff:** Speicherung, Abfragen und Historisierung.
- **Integrationen:** SMA und weitere externe Geräte oder Dienste.
- **Import/Export:** Datensicherung und Austauschformate.

## Vorläufige Projektstruktur

```text
EnergyTracker/
├── README.md
├── docs/
│   ├── 01-projekt/
│   ├── 02-fachkonzept/
│   ├── 03-technik/
│   └── 04-design/
└── src/
    └── (Anwendungscode folgt nach Architekturentscheidung)
```

## Noch offene Architekturentscheidungen

- Webanwendung oder lokale Anwendung.
- Backend- und Frontend-Technologie.
- Datenbank (z. B. lokal oder verwalteter Dienst).
- Hosting und Fernzugriff.
- Benutzer- und Rechteverwaltung.
- Backup-, Export- und Wiederherstellungsstrategie.

Es wird bewusst noch keine Datenbank festgelegt.
