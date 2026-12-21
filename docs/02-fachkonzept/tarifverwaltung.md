# Fachkonzept: Tarifverwaltung

## Zweck

Tarife liefern die Preisgrundlage für Kosten- und Erlösberechnungen. Änderungen dürfen historische Auswertungen nicht rückwirkend verfälschen.

## Geplante Tarifarten

- Strombezug
- Strom-Einspeisevergütung
- Gas
- Wasser
- Optional: weitere Brennstoffe und Gebühren

## Tarifdaten

Ein Tarifdatensatz soll mindestens enthalten:

- Tarifart und Bezeichnung
- Preis und Einheit (z. B. €/kWh oder €/m³)
- Gültig-ab-Datum
- Optional: Gültig-bis-Datum
- Anbieter und Vertragsinformationen
- Grundpreis und weitere Preisbestandteile, sofern relevant
- Quelle bzw. Herkunft der Angabe

## Historisierung

Tarifänderungen werden als neue zeitlich gültige Datensätze gespeichert. Für eine Kostenberechnung gilt der Tarif, der zum jeweiligen Verbrauchszeitraum gültig war.

## Offene Fragen

- Wie werden zeitvariable Stromtarife abgebildet?
- Werden Abschläge und tatsächliche Rechnungsbeträge erfasst?
- Wie werden Netzentgelte, Steuern und Grundpreise auf Verbrauchszeiträume verteilt?
