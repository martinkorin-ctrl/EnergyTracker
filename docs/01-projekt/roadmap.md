# Roadmap

Die Roadmap priorisiert ein kleines, zuverlässiges Privatwerkzeug. Funktionen werden nur dann in Version 1 aufgenommen, wenn sie zur manuellen Zählerstandserfassung und zu verlässlichen Verbrauchs-/Kostenauswertungen beitragen.

## Phase 1 – Fachliche Anforderungen und Entscheidungen

- [x] Umfang von Version 1 festlegen.
- [x] Energiearten, Messwerte und manuelle Eingaben definieren.
- [x] Zählerwechsel, Korrekturen und Tarifhistorie definieren.
- [x] Verbrauchs-, Schätz- und Kostenlogik festlegen.
- [x] Dashboard und Auswertungen beschreiben.
- [x] Fachliche und technische Entscheidungen konsolidieren.

**Status: abgeschlossen.**

## Phase 2 – Schlankes Datenmodell und Architektur

- [x] Fachliches Datenmodell und konkretes PostgreSQL-Schema erstellen.
- [x] Tabellen, Beziehungen, Schlüssel und notwendige Constraints definieren.
- [ ] Beispielabläufe für Zählerablesung, Tarifwechsel und Zählerwechsel testen und dokumentieren.
- [x] Neon PostgreSQL-Projekt und separaten Entwicklungsbranch einrichten; initiales Schema auf `development` anlegen. Next.js-Verbindung folgt.
- [ ] Authentifizierung für ein Benutzerkonto festlegen und einrichten.
- [ ] Zugriffsschutz für Haushaltsdaten umsetzen.
- [ ] Notwendige Tests für Verbrauchs- und Kostenberechnungen definieren.
- [ ] Einfachen Backup- und Exportweg festlegen.

**Abschlusskriterium:** Das Schema kann die bestätigten V1-Fälle korrekt abbilden, ohne unnötige Zukunftsfunktionen zu modellieren.

## Phase 3 – Erste nutzbare Anwendung

- [x] Next.js-/TypeScript-Projektgerüst einrichten.
- [x] Responsives Dashboard-Grundgerüst erstellen.
- [ ] Neon anbinden und Anmeldung umsetzen.
- [ ] Grundlayout und responsive Navigation vervollständigen.
- [ ] Stammdaten und Zähler verwalten.
- [ ] Manuelle Eingabemasken für Netzbezug, Einspeisung, PV-Erzeugung, Batterieentladung, Gas und Wasser erstellen.
- [ ] Messwerte korrigieren und Zählerwechsel nachvollziehbar abbilden.
- [ ] Tarife und Tarifwechsel verwalten.

## Phase 4 – Berechnungen und Auswertungen

- [ ] Verbrauchsdifferenzen und Gasumrechnung berechnen.
- [ ] PV-Kennzahlen nach den bestätigten Formeln berechnen.
- [ ] Kosten aus Messwerten und Tarifhistorie berechnen.
- [ ] Fehlende Zeiträume fachlich sinnvoll schätzen und kennzeichnen.
- [ ] Dashboard mit den wichtigsten Kennzahlen erstellen.
- [ ] Wochen-, Monats-, Quartals-, Jahres- und Gesamtauswertungen ergänzen.
- [ ] Diagramme und einfache Vergleiche ergänzen.
- [ ] Einfache Jahresprognosen ergänzen, sofern die Datenbasis ausreicht.

## Phase 5 – Absicherung und Alltagstauglichkeit

- [ ] Wichtige fachliche Tests durchführen.
- [ ] Darstellung und Bedienung auf MacBook und iPhone prüfen.
- [ ] HTTPS und Datenzugriffsschutz prüfen.
- [ ] Datenexport und Backup/Wiederherstellung testen.
- [ ] Offline-Lesezugriff für zuvor geladene Inhalte umsetzen, sofern mit vertretbarem Aufwand möglich.
- [ ] Erste private Version bereitstellen.

## Bewusst zurückgestellt

Nicht Bestandteil der ersten nutzbaren Version:

- Kachelofen/Holzverwaltung.
- Automatische SMA-Datenübernahme und andere automatische Datenquellen.
- CSV-/Excel-Import und geplante Importläufe.
- Komplexe Quellenpriorisierung und Importüberwachung.
- Mehrbenutzer- und Mehrhaushaltsfähigkeit.
- Umfangreiches Monitoring, mehrstufige Release-Pipelines und aufwendige Betriebsautomatisierung.
- Freie Dashboard-Konfiguration und komplexe Benachrichtigungsregeln.

Diese Funktionen werden erst wieder betrachtet, wenn ein konkreter Bedarf besteht.

## Arbeitsprinzip

1. Kleine, nutzbare Schritte statt langer Vorabplanung.
2. Fachliche Berechnungen zuerst korrekt machen.
3. Jede neue Funktion auf tatsächlichen privaten Nutzen prüfen.
4. Bestehende Daten und bestätigte Entscheidungen bei Änderungen schützen.
