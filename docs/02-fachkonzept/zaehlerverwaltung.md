# Fachkonzept: Zählerverwaltung

## Zweck

Die Zählerverwaltung ist die gemeinsame Grundlage für manuelle und automatische Messwerte.

## Zählerstammdaten

Ein Zähler soll mindestens folgende Angaben besitzen:

- Eindeutige interne Kennung
- Bezeichnung und Energietyp
- Zählernummer, falls vorhanden
- Einheit
- Einbau- und Ausbaudatum
- Messrichtung bzw. Messgröße
- Zugeordneter Bereich oder Messpunkt
- Quelle der Messwerte

## Zählerstände

Jeder Zählerstand wird als eigener historischer Datensatz gespeichert:

- Ablesezeitpunkt
- Messwert
- Einheit
- Erfassungsart (manuell oder automatisch)
- Optional: Notiz, Foto oder Herkunftsinformation

Verbrauchswerte werden aus aufeinanderfolgenden Ständen berechnet, nicht anstelle der Rohstände gespeichert.

## Zählerwechsel

Beim Wechsel wird der alte Zähler mit Ausbauzeitpunkt abgeschlossen und ein neuer Zähler angelegt. Anfangs- und Endstände müssen dokumentiert werden, damit Zeitreihen korrekt fortgeführt werden.

## Einheitliche Eingabemaske

Eine gemeinsame Eingabemaske soll je nach ausgewähltem Zähler passende Felder und Einheiten anzeigen. Plausibilitätsprüfungen sollen negative oder ungewöhnlich große Sprünge kennzeichnen, aber nicht ungeprüft verwerfen.
