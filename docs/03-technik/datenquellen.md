# Technische Dokumentation: Datenquellen

## Grundsatz

Für jeden Datenpunkt sollen Quelle, Messgröße, Einheit, Zeitstempel und Aktualisierungsart nachvollziehbar sein.

## SMA-Anlage

Bisherige Projektarbeiten haben das lokale Auslesen von SMA-Daten über Python und das Paket `pysma-plus` untersucht.

Bekannte Komponenten:
- Sunny Tripower 10.0 SE
- Sunny Home Manager 2.0
- Batteriespeicher

Geplante Messgrößen:
- PV-Erzeugung
- Netzeinspeisung
- Netzbezug
- Batterieladung und -entladung
- Ladezustand und Momentanleistung, sofern verfügbar

Die konkrete Register- und Datenpunktliste wird separat gepflegt. Rohwerte, Register, Skalierung und Einheit müssen gemeinsam dokumentiert werden.

## Manuelle Eingaben

- Zählerstände
- Holzlieferungen und Verbrauch
- Investitionen und Kosten
- Tarifänderungen
- Korrekturen mit Begründung

## Weitere Quellen

Mögliche spätere Quellen sind Stromzähler, Gas- und Wasserzähler, Wallbox sowie Abrechnungsdateien von Versorgern.

## Qualitätsanforderungen

- Zeitstempel inklusive Zeitzonenbezug sauber behandeln.
- Doppelte Importe erkennen.
- Datenquelle und Importzeitpunkt speichern.
- Fehlerhafte oder fehlende Werte markieren.
- Rohdaten nach Möglichkeit unverändert archivieren.
