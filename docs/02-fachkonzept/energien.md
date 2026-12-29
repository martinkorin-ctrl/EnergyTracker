# Fachkonzept: Energien

## Strom

Strom wird in getrennte Energieflüsse aufgeteilt:

- Netzbezug: Energie aus dem öffentlichen Netz in den Haushalt.
- Einspeisung: Energie vom Haushalt in das öffentliche Netz.
- PV-Erzeugung: erzeugte Energie der Photovoltaikanlage.
- Batterieladung: Energie, die in den Batteriespeicher geladen wird.
- Batterieentladung: Energie, die aus dem Speicher entnommen wird.
- Wallbox: Energieverbrauch des Ladevorgangs eines Elektrofahrzeugs.

Die Werte dürfen nicht unkritisch addiert werden. Für Energiebilanzen müssen Messpunkt und Richtung jedes Energieflusses eindeutig sein.

## Gas

- Zählerstand üblicherweise in m³.
- Umrechnung in kWh anhand der abrechnungsrelevanten Faktoren (z. B. Zustandszahl und Brennwert).
- Faktoren und deren Gültigkeitszeiträume müssen dokumentiert werden.

## Wasser

- Erfassung von Zählerständen und daraus berechneten Verbräuchen.
- Einheit üblicherweise m³.
- Preisbestandteile und Abrechnungszeiträume sollen später ergänzt werden können.

## Holz / Kachelofen

- Holz wird in einem eigenen Bereich **Kachelofen** verwaltet, nicht als kumulativer Zählerstand.
- Bestellungen werden mit Monat/Jahr, Anbieter, Holzart, Brennwert, Heizwert, Bestellmenge in Raummetern (RM), Preis je RM und Lieferkosten erfasst.
- Der Gesamtpreis ergibt sich aus Bestellmenge × Preis je RM + Lieferkosten. Die Kosten je kWh können anhand von Brennwert und Heizwert ausgewiesen werden.
- Holzarten und ihre Brenn-/Heizwerte orientieren sich an der Werteliste der bestehenden Beispieldatei; die Werte sollen im Tool nachvollziehbar und pflegbar sein.
- Für jede Heizsaison werden der Holzbestand zu Saisonbeginn und der Restbestand am Saisonende manuell erfasst.
- Der Startbestand einer neuen Saison entspricht dem Restbestand der vorherigen Saison zuzüglich der für die neue Saison vorgesehenen Neubestellungen. Jede Bestellmenge darf in einer Saisonbilanz nur einmal berücksichtigt werden.
- Abbrände werden datiert als kumulierter Gesamtzähler erfasst. Die Anzahl der Abbrände einer Saison ergibt sich aus der Differenz der Zählerstände.
- Saisonverbrauch (RM) = Startbestand (RM) − Restbestand (RM), wenn der Startbestand bereits alle für diese Saison verfügbaren Bestellungen enthält.
- Durchschnittlicher Holzverbrauch je Abbrand = Saisonverbrauch (RM) ÷ Abbrände der Saison.
- Aus den Daten können zusätzlich Kosten je Abbrand und Energie je Abbrand abgeleitet werden. Die bestehende Tabelle enthält außerdem Vergleiche zu Gaspreis und Gasäquivalent; deren genaue Berechnungsregeln sind vor Umsetzung zu dokumentieren.

## Einheiten und Zeitbezug

Jeder Messwert benötigt eine eindeutige Einheit und einen Zeitbezug. Rohwerte sollen erhalten bleiben; Umrechnungen werden nachvollziehbar dokumentiert.
