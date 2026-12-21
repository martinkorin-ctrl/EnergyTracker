# EnergyTracker

EnergyTracker ist eine Anwendung zur Erfassung, Verwaltung und Auswertung der Energie- und Ressourcendaten eines privaten Haushalts.

## Ziel und Nutzung

- Nutzung auf MacBook und iPhone, auch außerhalb des Heimnetzwerks.
- Ein Benutzerkonto und ein Haushalt.
- Responsive, moderne Oberfläche mit hellem und dunklem Modus.
- Supabase mit PostgreSQL als Datenbank; Supabase Auth für die Anmeldung.

## Umfang Version 1

- Strom: Netzbezug und Einspeisung.
- PV-Erzeugung und Batterieentladung.
- Gas und Wasser.
- Tarifverwaltung mit historischer Gültigkeit.
- Manuelle Messwerterfassung, Auswertungen, Diagramme und PDF-Berichte.
- Aktivitäts- und Änderungshistorie sowie Datensicherung.

Automatische SMA-Datenübernahme und CSV-/Excel-Import sind spätere Erweiterungen. Die Architektur soll diese Erweiterungen ermöglichen.

## Projektstatus

**Anforderungsaufnahme abgeschlossen.** Als nächstes folgen Datenmodell und konkrete technische Architektur. Die vollständigen Anforderungen stehen in [Anforderungen Version 1](docs/02-fachkonzept/anforderungen-version-1.md).

## Dokumentation

- [Projektvision](docs/01-projekt/vision.md)
- [Ziele und Umfang](docs/01-projekt/ziele-und-umfang.md)
- [Roadmap](docs/01-projekt/roadmap.md)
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
