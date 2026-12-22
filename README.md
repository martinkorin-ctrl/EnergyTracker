# EnergyTracker

EnergyTracker ist ein kleines privates Werkzeug zur Erfassung von Zählerständen sowie zur Auswertung von Energieverbrauch und Kosten eines Haushalts.

## Ziel und Nutzung

- Ein Benutzerkonto und ein Haushalt.
- Nutzung auf MacBook und iPhone, auch außerhalb des Heimnetzwerks.
- Responsive Webanwendung/PWA.
- Supabase / PostgreSQL als Datenbank.
- Manuelle Erfassung in Version 1.

## Umfang Version 1

- Strom: Netzbezug und Einspeisung.
- PV-Erzeugung und Batterieentladung.
- Gas und Wasser.
- Holz/Kachelofen: Verbrauch und Holzbestellungen.
- Historische Tarifverwaltung.
- Automatische Verbrauchs- und Kostenberechnung.
- Dashboard, Diagramme, Zeitraumauswertungen und einfacher PDF-Export.
- Nachvollziehbare Korrekturen und Zählerwechsel.
- Datensicherung und Datenexport; der konkrete Sicherungsweg wird noch festgelegt.

Automatische SMA-Datenübernahme, CSV-/Excel-Import und komplexe Importautomatisierung sind ausdrücklich spätere Erweiterungen.

## Projektstatus

**Fachliche Anforderungsaufnahme und Architekturentscheidungen konsolidiert.** Als nächstes wird das konkrete, schlanke Datenbankschema für Version 1 erstellt.

## Dokumentation

- [Projektvision](docs/01-projekt/vision.md)
- [Ziele und Umfang](docs/01-projekt/ziele-und-umfang.md)
- [Roadmap](docs/01-projekt/roadmap.md)
- [Entscheidungsregister](docs/01-projekt/entscheidungsregister.md)
- [Anforderungen Version 1](docs/02-fachkonzept/anforderungen-version-1.md)
- [Fachkonzept Energien](docs/02-fachkonzept/energien.md)
- [Tarifverwaltung](docs/02-fachkonzept/tarifverwaltung.md)
- [PV-Anlage](docs/02-fachkonzept/pv-anlage.md)
- [Zählerverwaltung](docs/02-fachkonzept/zaehlerverwaltung.md)
- [Auswertungen](docs/02-fachkonzept/auswertungen.md)
- [Technische Architektur](docs/03-technik/architektur.md)
- [Datenquellen](docs/03-technik/datenquellen.md)
- [Datenmodell](docs/03-technik/datenmodell.md)
- [Navigation und Dashboard](docs/04-design/navigation-dashboard.md)
