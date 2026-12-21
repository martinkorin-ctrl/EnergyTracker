# Technische Architektur

## Architekturziele

Die Anwendung soll auf MacBook und iPhone nutzbar sein, auch außerhalb des Heimnetzwerks. Sie wird modular aufgebaut, damit Fachlogik, Datenspeicherung, Benutzeroberfläche, Import/Export und externe Datenquellen voneinander getrennt bleiben.

## Festgelegte technische Grundlage

- **Datenbank:** Supabase / PostgreSQL.
- **Authentifizierung:** Supabase Auth.
- **Benutzerumfang:** ein Benutzerkonto und ein Haushalt in Version 1.
- **Zugriff:** über das Internet, nicht auf das Heimnetz beschränkt.

Die konkrete Frontend-Technologie, Hosting-Plattform und Bereitstellungsarchitektur sind noch gesondert festzulegen. Eine responsive Webanwendung ist das Zielbild; die konkrete technische Auswahl darf nicht als bereits beschlossen behandelt werden.

## Logische Komponenten

- **Benutzeroberfläche:** Dashboard, responsive Navigation, Eingabemasken, Diagramme und Berichte.
- **Fachlogik:** Verbrauchsdifferenzen, Energieflüsse, Umrechnungen, Tarifberechnung, Schätzungen und Prognosen.
- **Datenzugriff:** PostgreSQL-Datenmodell, Abfragen, Historisierung und Zugriffsschutz.
- **Authentifizierung und Sicherheit:** Anmeldung, optionale Zwei-Faktor-Authentifizierung und rollen-/nutzerbezogene Datenzugriffe.
- **Integrationen:** spätere SMA-Anbindung und weitere Datenquellen.
- **Import/Export:** manuelle Erfassung in Version 1; später CSV-/Excel-Import; CSV-/SQL-Datensicherung.

## Architekturprinzipien

1. **Modularität:** Energiearten und Querschnittsfunktionen werden fachlich getrennt.
2. **Historisierung:** Messwertkorrekturen, Tarifänderungen und Zählerwechsel bleiben nachvollziehbar.
3. **Präzision:** Berechnungen erfolgen mit geeigneten Dezimaldatentypen; gerundet wird erst für die Anzeige.
4. **Datenherkunft:** Messwerte erhalten Status und Herkunft, damit manuelle und spätere automatisierte Quellen unterscheidbar bleiben.
5. **Sicherheit:** Datenbankzugriffe werden durch geeignete Zugriffspolitiken (insbesondere Supabase Row Level Security) geschützt.
6. **Erweiterbarkeit:** spätere Importe und SMA-Integration sollen ohne grundlegenden Umbau möglich sein.
7. **Offline-Lesen:** zuvor geladene Daten sollen offline lesbar bleiben; Offline-Eingabe ist in Version 1 nicht vorgesehen.

## Noch auszuarbeiten

- Frontend- und Backend-Technologie.
- Hosting, Deployment und Umgebungen.
- Konkretes relationales Datenmodell und Migrationen.
- Supabase Row Level Security und Auth-Konfiguration.
- Offline-Cache und Aktualisierungsstrategie.
- Automatisierung des lokalen CSV-/SQL-Exports.
- Sichere Fehlerprotokollierung und Aktivitätshistorie.
- Test- und Wiederherstellungsstrategie.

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

Die technische Implementierung beginnt nach Abschluss des Datenmodells und der konkreten Architekturplanung.
