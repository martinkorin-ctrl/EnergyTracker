# Fachliches Datenmodell

Dieses Dokument beschreibt zunächst die benötigten Konzepte, nicht das endgültige Datenbankschema.

## Zentrale Entitäten

### EnergySource
Beschreibt einen Energieträger oder Energiefluss, z. B. Netzbezug, Einspeisung, Gas oder Wasser.

### Meter
Beschreibt einen Zähler oder Messpunkt mit Typ, Einheit und Gültigkeitszeitraum.

### Reading
Ein einzelner Messwert mit Zeitpunkt, Wert, Einheit, Quelle und Erfassungsart.

### Tariff
Ein zeitlich gültiger Preisdatensatz mit Tarifart, Preis, Einheit und Anbieter.

### Device
Ein technisches Gerät bzw. eine Anlagenkomponente, z. B. Wechselrichter oder Batteriespeicher.

### Investment
Eine Investition oder Ausgabe mit Datum, Betrag, Kategorie und optionalem Bezug zu einer Anlagenkomponente.

### ImportRun
Dokumentiert einen automatischen Datenabruf oder Dateiimport einschließlich Status und Fehlern.

## Wichtige Modellierungsregeln

- Messwerte und Zählerstände sind historisch und grundsätzlich unveränderlich.
- Korrekturen sollen nachvollziehbar sein.
- Jede Messgröße hat eine definierte Einheit.
- Messpunkt und Flussrichtung sind eindeutig.
- Tarif- und Geräteänderungen besitzen Gültigkeitszeiträume.
- Rohdaten und daraus abgeleitete Kennzahlen werden unterschieden.

## Noch zu klären

- Speicherung von Momentanwerten gegenüber kumulierten Zählerständen.
- Granularität und Aufbewahrungsdauer.
- Umgang mit fehlenden oder verspäteten Daten.
- Beziehungen zwischen PV-Erzeugung, Hausverbrauch, Batterie und Netz.
