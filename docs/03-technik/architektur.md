# Technische Architektur

## Zweck und Leitlinie

EnergyTracker ist ein kleines privates Werkzeug für einen Haushalt. Es soll Zählerstände erfassen, Verbräuche und Kosten berechnen und die Ergebnisse verständlich darstellen. Die Architektur soll zuverlässig und wartbar sein, aber keine unnötige Plattform- oder Betriebs-Komplexität erzeugen.

## Festgelegte Grundlage

- **Datenbank und Backend-Dienste:** Supabase / PostgreSQL.
- **Anmeldung:** Supabase Auth mit E-Mail und Passwort; keine 2FA in Version 1.
- **Frontend:** Next.js, React und TypeScript.
- **Darstellung:** responsive Webanwendung/PWA für MacBook und iPhone.
- **Styling:** Tailwind CSS und gezieltes eigenes CSS.
- **Diagramme:** etablierte Bibliothek für Linien-, Balken- und Flächendiagramme.
- **Nutzung:** ein Benutzerkonto, ein Haushalt, Zugriff über das Internet.

## Einfache logische Aufteilung

1. **Oberfläche:** Navigation, Dashboard, Eingabemasken, Diagramme und Einstellungen.
2. **Fachlogik:** Zählerdifferenzen, Gasumrechnung, PV-Kennzahlen, Tarif- und Kostenberechnung, Schätzungen und einfache Prognosen.
3. **Datenzugriff:** Supabase-Abfragen, Datenvalidierung und Zugriffsschutz.
4. **Datenhaltung:** PostgreSQL mit Historie für Messwerte, Zähler und Tarife.

Diese Aufteilung ist logisch; sie erfordert keine Vielzahl separater Dienste oder Microservices.

## Daten- und Sicherheitsprinzipien

- Originale Messwerte bleiben die maßgebliche Datenbasis.
- Korrekturen, Tarifänderungen und Zählerwechsel bleiben nachvollziehbar.
- Berechnungen erfolgen mit geeigneter Dezimalgenauigkeit; Rundung erst bei Anzeige.
- Eingaben werden technisch und fachlich validiert.
- Supabase Row Level Security schützt die Haushaltsdaten des angemeldeten Benutzers.
- Geheimnisse und Zugangsdaten gehören nicht in das GitHub-Repository.
- Kommunikation erfolgt ausschließlich verschlüsselt über HTTPS.

## Entwicklung und Datenbankänderungen

- Quellcode und Dokumentation liegen in GitHub.
- Datenbankänderungen werden als versionierte SQL-Migrationen abgelegt.
- Migrationen werden vor Übernahme geprüft; für ein privates Projekt genügt ein einfacher, kontrollierter Ablauf.
- Tests konzentrieren sich auf fachlich kritische Fälle: Messwertdifferenzen, Zählerwechsel, Tarifwechsel, Gasumrechnung, Schätzungen und Kosten.
- Keine verpflichtende komplexe CI/CD-, Staging- oder Monitoring-Plattform für Version 1.

## Offline und Datensicherung

- Bereits geladene Inhalte sollen nach Möglichkeit offline lesbar sein.
- Neue Eingaben und Änderungen benötigen in Version 1 eine Internetverbindung.
- Datensicherung und Datenexport sind erforderlich; konkreter Weg, Formate und Automatisierung werden noch festgelegt.
- Ein Wiederherstellungstest ist vor Bereitstellung vorzusehen.

## Spätere Erweiterungen

SMA-Anbindung, CSV-/Excel-Import und automatische Datenimporte sind nicht Teil von Version 1. Das Datenmodell soll spätere Ergänzungen nicht unnötig erschweren; spezielle Importadapter, Zeitpläne und Überwachungsfunktionen werden aber erst bei konkretem Bedarf geplant und gebaut.

## Offene Umsetzungsentscheidungen

- Hosting-Anbieter und konkrete Bereitstellung.
- Exakte Tabellen und Spalten des PostgreSQL-Schemas.
- Konkrete Offline-Cache-Umsetzung.
- Praktischer Backup-/Exportablauf.
- Inhalt und Umfang des einfachen PDF-Exports sowie die genaue Formel für Vergleiche zwischen Holz- und Gaskosten.
- Noch nicht ausdrücklich bestätigte fachliche Annahmen, insbesondere Brutto-/Nettopreise.
