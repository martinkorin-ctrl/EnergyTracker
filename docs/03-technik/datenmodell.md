# Datenmodell – Version 1

## Ziel

Das Datenmodell bildet die manuelle Erfassung von Zählerständen und die daraus abgeleiteten Verbräuche und Kosten für einen privaten Haushalt ab. Es soll verständlich bleiben und nur die für Version 1 benötigten Konzepte enthalten.

Dieses Dokument beschreibt die fachlichen Entitäten. Die konkreten SQL-Tabellen, Datentypen, Schlüssel und Constraints werden im nächsten Umsetzungsschritt daraus abgeleitet und mit Beispieldaten ergänzt.

## Kernbereiche

### 1. Haushalt und Benutzer

- Ein Supabase-Auth-Benutzer.
- Ein zugehöriger Haushalt.
- Haushaltsdaten sind durch Row Level Security auf diesen Benutzer beschränkt.

### 2. Messkanäle

Ein Messkanal bezeichnet eine eindeutig messbare Größe, zum Beispiel:

- Strom-Netzbezug (kWh).
- Strom-Netzeinspeisung (kWh).
- PV-Erzeugung (kWh).
- Batterieentladung (kWh).
- Gas (m³).
- Wasser (m³).

Die Messkanäle sind fachlich getrennt, auch wenn sie zu einem physischen Zähler oder Gerät gehören können.

### 3. Zähler

Ein Zählerdatensatz beschreibt einen physischen Zähler mit:

- Messkanal bzw. Messgröße.
- Bezeichnung und optionaler Zählernummer.
- Einheit.
- Gültig-ab- und optional Gültig-bis-Datum.
- Status.

Bei einem Zählerwechsel bleibt der alte Zähler historisch erhalten und ein neuer Zählerdatensatz wird angelegt. Der Wechsel wird mit Datum und den zugehörigen End-/Anfangsständen dokumentiert.

### 4. Messwerte

Ein Messwert enthält mindestens:

- Eindeutige ID.
- Messkanal und zugehörigen Zähler, soweit zutreffend.
- Ablesedatum ohne Uhrzeit.
- Kumulierten Zählerstand.
- Einheit.
- Herkunft (Version 1: manuell).
- Status (tatsächlich, korrigiert oder storniert).
- Erstellungs- und Änderungsinformationen.

Regeln:

- Pro Messkanal/Zähler und Datum nur ein aktiver Messwert.
- Ein späterer kumulierter Stand muss grundsätzlich höher oder gleich dem vorherigen Stand sein; Abweichungen lösen eine Prüfung aus.
- Ein erster Messwert wird gespeichert; eine Verbrauchsdifferenz entsteht erst mit einem zweiten geeigneten Messwert.
- Korrekturen werden nachvollziehbar gespeichert und nicht spurlos überschrieben.

### 5. Tarife

Tarife werden nach Energiebereich getrennt verwaltet und besitzen Gültigkeitszeiträume.

- Strom: Arbeitspreis, monatlicher Grundpreis, Einspeisevergütung.
- Gas: Arbeitspreis, monatlicher Grundpreis, Brennwert, Zustandszahl.
- Wasser: Trinkwasserpreis, Abwasserpreis und Grundgebühren.

Tarifänderungen erzeugen eine neue Tarifversion. Frühere Versionen bleiben für historische Kostenberechnungen erhalten. Tarifwechsel erfordern einen zusätzlichen Messwert am Stichtag.

### 6. Holzbestellungen, Heizsaisons und Abbrände

Holz wird nicht als Zählerkanal modelliert. Der Bereich Kachelofen verwendet eigene fachliche Datensätze:

- **Holzart:** Bezeichnung sowie Brennwert und Heizwert.
- **Holzbestellung:** Monat/Jahr, Anbieter, Holzart, Menge in RM, Preis je RM und Lieferkosten. Der Gesamtpreis und Energiepreise je kWh sind abgeleitete Werte.
- **Heizsaison:** Saisonbezeichnung sowie manuell erfasster Startbestand und Restbestand am Saisonende.
- **Abbrandzählerstand:** Datum und kumulierte Anzahl der Abbrände; die Differenz innerhalb der Saison ergibt die saisonale Anzahl.

Der Startbestand einer neuen Saison entspricht dem Restbestand der vorherigen Saison zuzüglich der für die neue Saison bestimmten Bestellungen. Jede Bestellmenge wird genau einmal in einer Saisonbilanz berücksichtigt. Der Holzverbrauch der Saison ergibt sich aus Startbestand minus Saisonendbestand. Verbrauch, Kosten und Energie je Abbrand sind daraus abgeleitete Kennzahlen.

### 7. Berechnungen und Auswertungen

Verbrauchswerte werden aus aufeinanderfolgenden kumulierten Messwerten berechnet. Sie müssen nicht als unabhängige Rohdaten gespeichert werden; optionale Zwischenspeicherung ist möglich.

- Strom/PV: Haushaltsverbrauch = PV-Ertrag − Einspeisung + Netzbezug.
- PV-Eigenverbrauch = PV-Ertrag − Einspeisung.
- Gas-kWh = Gas-m³ × Brennwert × Zustandszahl.
- Wasserverbrauch = Differenz der Wasserzählerstände.
- Kosten = Verbrauch × gültiger Arbeitspreis + zeitanteiliger Grundpreis.
- Einspeiseerlöse werden separat berechnet und nicht mit Kosten verrechnet.

Schätzungen und Prognosen sind von tatsächlichen Messwerten unterscheidbar. Schätzungen werden bei nachgetragenen tatsächlichen Messwerten aktualisiert.

### 8. Historie und Sicherung

Für Version 1 genügt eine einfache, nachvollziehbare Änderungshistorie für:

- Messwertkorrekturen und Stornierungen.
- Tarifänderungen.
- Zählerwechsel.
- Wichtige Einstellungen und Sicherungsaktionen.

Ein umfassendes Ereignis- oder Monitoring-System ist nicht erforderlich.

## Geplante konkrete Tabellen

Das endgültige Schema wird voraussichtlich mit wenigen klaren Tabellen auskommen:

- `households`
- `measurement_channels`
- `meters`
- `meter_readings`
- `tariffs` bzw. Tarifversionen mit energieträgerspezifischen Feldern
- `wood_types`
- `wood_orders`
- `heating_seasons`
- `burn_count_readings`
- `reading_change_log` bzw. eine schlanke Änderungshistorie

Die genaue Aufteilung wird anhand der SQL-Constraints und fachlichen Beispiele entschieden. Bestell- und Saisonkennzahlen werden nach Möglichkeit aus den Originaleingaben berechnet. Keine Tabellen für automatische Importläufe oder externe Geräteintegration in Version 1.

## Vor Umsetzung zu konkretisieren

- Datentypen und Präzision.
- Primär- und Fremdschlüssel.
- Eindeutigkeits- und Plausibilitätsregeln.
- Tarifversionen und Gültigkeitsgrenzen.
- RLS-Policies.
- Beispieldaten und Tests für Zählerwechsel, Tarifwechsel, Korrekturen, Holzbestellungen, Saisonbilanzen, Abbrandzähler und Kostenberechnung.
