# Technische Dokumentation: Datenquellen

## Grundsatz

Für jeden Datenpunkt sollen Quelle, Messgröße, Einheit, Zeitstempel und Erfassungsart nachvollziehbar sein.

Die erste Version von EnergyTracker arbeitet mit manueller Datenerfassung. Automatische Schnittstellen sind für spätere Ausbaustufen vorgesehen. Das Datenmodell soll beide Erfassungsarten unterstützen, damit automatische Quellen später ergänzt werden können, ohne die fachliche Datenstruktur grundlegend zu ändern.

## Manuelle Erfassung in der ersten Version

Strom- und PV-Daten werden zunächst manuell eingetragen. Es erfolgt in dieser Phase kein direkter Abruf aus dem Wechselrichter, dem Sunny Home Manager oder anderen Geräten.

Vorgesehene manuelle Strom- und PV-Daten umfassen – abhängig von den vorhandenen Zählern und Messmöglichkeiten:

- PV-Erzeugung
- Netzeinspeisung
- Netzbezug
- Batterieladung und -entladung
- weitere relevante Zählerstände oder Verbrauchswerte

Weitere manuelle Eingaben:

- Gas- und Wasserzählerstände
- Holzlieferungen und Holzverbrauch
- Investitionen und sonstige Kosten
- Tarifänderungen
- Korrekturen mit Begründung

Die bestehende Arbeitsmappe `data/examples/Brennholzbestellungen.xlsx` dient als fachliche Vorlage für den Bereich Kachelofen. Ihre Bestellfelder (Anbieter, Holzart, Brenn-/Heizwert, Menge in RM, Preis und Lieferkosten) sowie ihre Saison- und Abbrandkennzahlen sollen bei der manuellen Eingabe im Tool berücksichtigt werden. Ein XLSX-Import ist dadurch nicht Bestandteil von Version 1.

Die Eingabemaske soll Messgröße, Wert, Einheit und zugehörigen Zeitpunkt bzw. Abrechnungszeitraum erfassen. Bei Zählerständen müssen außerdem Zählerwechsel und Zählerstände mit plausibler zeitlicher Reihenfolge berücksichtigt werden.

## SMA-Anlage – spätere automatische Anbindung

Eine direkte SMA-Anbindung ist als mögliche spätere Ausbaustufe vorgesehen, gehört aber nicht zum Funktionsumfang der ersten Version.

Bisherige technische Vorarbeiten haben das lokale Auslesen von SMA-Daten über Python und das Paket `pysma-plus` untersucht. Diese Vorarbeiten sind noch keine produktive Datenanbindung von EnergyTracker.

Bekannte Komponenten:

- Sunny Tripower 10.0 SE
- Sunny Home Manager 2.0
- Batteriespeicher

Mögliche spätere Messgrößen:

- PV-Erzeugung
- Netzeinspeisung
- Netzbezug
- Batterieladung und -entladung
- Ladezustand und Momentanleistung, sofern verfügbar

Bei einer späteren Integration müssen Register bzw. Datenpunkte, Rohwerte, Skalierung und Einheit gemeinsam dokumentiert werden. Automatisch eingelesene Werte sollen als solche gekennzeichnet und von manuellen Eingaben unterscheidbar sein.

## Weitere mögliche Quellen

Weitere spätere Datenquellen können sein:

- Strom-, Gas- und Wasserzähler
- Wallbox bzw. Fahrzeug
- Abrechnungs- und Verbrauchsdateien von Versorgern
- weitere Energiegeräte und Schnittstellen

Die Anbindung erfolgt erst nach entsprechender Priorisierung und technischer Prüfung.

## Qualitätsanforderungen

- Erfassungsart und Datenquelle speichern (z. B. manuell oder automatisch).
- Messzeitpunkt bzw. Abrechnungszeitraum eindeutig dokumentieren.
- Zeitstempel inklusive Zeitzonenbezug sauber behandeln.
- Doppelte Importe und doppelte Eingaben erkennen.
- Erfassungs- bzw. Importzeitpunkt speichern.
- Fehlerhafte, fehlende oder korrigierte Werte markieren.
- Korrekturen nachvollziehbar protokollieren.
- Rohdaten nach Möglichkeit unverändert archivieren.
