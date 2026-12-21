# Roadmap

Die Roadmap basiert auf den fachlichen Anforderungen in [Anforderungen Version 1](../02-fachkonzept/anforderungen-version-1.md).

## Phase 1 – Anforderungen und Konzept

- [x] Grundstruktur des GitHub-Repositories anlegen.
- [x] Umfang von Version 1 festlegen.
- [x] Messwerterfassung, Zählerwechsel und Korrekturen definieren.
- [x] Tarifverwaltung und Kostenberechnung definieren.
- [x] Energie-, Schätz- und Prognoselogik definieren.
- [x] Dashboard, Auswertungen und Bedienung festlegen.
- [x] Anmeldung, Datensicherung, Protokollierung und Fehlerbehandlung festlegen.
- [x] Anforderungen konsolidieren.

**Status: abgeschlossen.**

## Phase 2 – Datenmodell und Architektur

- [ ] Fachliches und technisches Datenmodell ausarbeiten.
- [ ] Tabellen, Beziehungen, Constraints und Historisierung definieren.
- [ ] Supabase/PostgreSQL und Supabase Auth konkret konfigurieren.
- [ ] Zugriffsschutz und Row Level Security definieren und testen.
- [ ] Hosting und responsive Webarchitektur festlegen.
- [ ] Offline-Lesezugriff und Cache-Strategie planen.
- [ ] Backup-, CSV-/SQL-Export- und Wiederherstellungsablauf spezifizieren.
- [ ] Testfälle für Tarifwechsel, Zählerwechsel, Schätzungen und Korrekturen erstellen.

## Phase 3 – Grundversion

- [ ] Projektgerüst und Entwicklungsumgebung einrichten.
- [ ] Anmeldung und geschützten Zugriff umsetzen.
- [ ] Datenbank und Stammdatenverwaltung umsetzen.
- [ ] Manuelle Messwerterfassung für Strom, PV, Batterie, Gas und Wasser umsetzen.
- [ ] Tarifverwaltung umsetzen.
- [ ] Validierung, Korrekturen, Stornierungen und Aktivitätsprotokoll umsetzen.
- [ ] Energie- und Kostenberechnungen umsetzen.

## Phase 4 – Dashboard und Auswertungen

- [ ] Dashboard und responsive Navigation umsetzen.
- [ ] Wochen-, Monats-, Quartals-, Jahres- und Gesamtauswertungen erstellen.
- [ ] Vergleiche mit Vor- und Vorjahreszeiträumen ergänzen.
- [ ] Diagramme und Prognosen integrieren.
- [ ] PDF-Berichte bereitstellen.
- [ ] Interne Hinweise und zentrale Suche ergänzen.

## Phase 5 – Sicherung, Qualität und Veröffentlichung

- [ ] Automatischen wöchentlichen lokalen CSV-/SQL-Export umsetzen.
- [ ] Manuellen Export und Wiederherstellungsprozess testen.
- [ ] Offline-Lesezugriff implementieren.
- [ ] Sicherheits-, Funktions- und Gerätetests durchführen.
- [ ] Erste nutzbare Version veröffentlichen.

## Phase 6 – Spätere Erweiterungen

- [ ] CSV-/Excel-Import.
- [ ] SMA-Datenübernahme.
- [ ] Erweiterte Diagramme und Filter.
- [ ] Weitere Datenquellen und Funktionen nach Bedarf.

## Statusdefinition

- Offen: noch nicht begonnen.
- In Arbeit: aktuell in Umsetzung.
- Erledigt: umgesetzt und geprüft.
