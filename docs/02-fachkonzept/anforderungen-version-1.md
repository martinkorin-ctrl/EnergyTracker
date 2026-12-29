# Anforderungen Version 1

**Status:** Fachliche Anforderungsaufnahme abgeschlossen  
**Stand:** 22.12.2026  
**Geltungsbereich:** Erste nutzbare Version von EnergyTracker

Dieses Dokument konsolidiert die Entscheidungen aus der Anforderungsaufnahme. Es ist die fachliche Grundlage für Datenmodell, Architektur und Umsetzung. Nicht ausdrücklich festgelegte technische Detailfragen bleiben als Architektur- bzw. Umsetzungsaufgaben offen.

## 1. Ziel und Nutzung

EnergyTracker erfasst und analysiert die Energie- und Ressourcendaten eines privaten Haushalts. Die Anwendung soll auf MacBook und iPhone nutzbar sein, auch außerhalb des Heimnetzwerks.

- Ein Benutzerkonto und ein Haushalt.
- Responsive Bedienung für MacBook und iPhone.
- Zugriff über eine sichere Internetverbindung.
- Bereits geladene Inhalte bleiben bei fehlender Internetverbindung lesbar.
- Im Offline-Modus werden Offline-Status und Zeitpunkt der letzten Aktualisierung angezeigt.
- Neue Eingaben und Änderungen benötigen in Version 1 eine Internetverbindung.

## 2. Umfang von Version 1

Enthalten sind:
- Strom: Netzbezug und Netzeinspeisung.
- PV: kumulierte Erzeugung.
- Batterie: kumulierte Entladung.
- Gas: Zählerstände in m³ mit Umrechnung in kWh.
- Wasser: Zählerstände in m³.
- Holz/Kachelofen: Holzbestellungen, Heizsaisonbestände und Abbrände erfassen und daraus saisonalen Holzverbrauch sowie Kennzahlen je Abbrand berechnen.
- Tarifverwaltung für Strom, Gas und Wasser.
- Dashboard, Auswertungen, Diagramme und einfacher PDF-Export; aufwendig gestaltete PDF-Berichte sind nicht Teil von Version 1.
- Messwert-, Tarif-, Zähler- und Aktivitätshistorie.
- Datensicherung und Datenexport.

Nicht Bestandteil der ersten Version sind automatische SMA-Datenübernahme, CSV-/Excel-Import und Offline-Eingabe. Die Architektur soll spätere Ergänzungen ermöglichen. Die SMA-Anbindung ist ausdrücklich eine spätere Ausbaustufe.

## 3. Datenerfassung und Messwerte

### 3.1 Eingabearten

Version 1 nutzt manuelle Eingabemasken. Für jeden Bereich gibt es eigene Eingabemasken. Später sollen zusätzlich CSV-/Excel-Import und automatisierte Datenquellen wie SMA möglich sein.

### 3.2 Erfasste Werte

| Bereich | Erfassung | Einheit |
|---|---|---|
| Strom Netzbezug | Kumulativer Zählerstand | kWh |
| Strom Einspeisung | Kumulativer Zählerstand | kWh |
| PV-Erzeugung | Kumulativer Erzeugungszähler | kWh |
| Batterie | Kumulative Entladung | kWh |
| Gas | Zählerstand | m³ |
| Wasser | Zählerstand | m³ |

Es gibt in Version 1 genau einen aktiven Zähler je Energieart. Zählerwechsel werden historisch abgebildet. Mehrere parallele Zähler je Energieart sind nicht vorgesehen.

### 3.2.1 Holzbestellungen, Heizsaison und Abbrände

Der Bereich Kachelofen verwendet keine Zählerstände. Die Bestelleingabe orientiert sich an der bestehenden Brennholz-Tabelle und erfasst:

- Monat/Jahr der Bestellung.
- Anbieter.
- Holzart mit Brennwert und Heizwert.
- Bestellmenge in Raummetern (RM).
- Preis je RM und Lieferkosten.
- Gesamtpreis als berechneter Wert.

Eine pflegbare Holzartenliste stellt die zugehörigen Brenn- und Heizwerte bereit. Die Kosten je kWh können getrennt anhand von Brennwert und Heizwert berechnet werden.

Pro Heizsaison werden Startbestand und Restbestand am Saisonende manuell erfasst. Der Startbestand einer neuen Saison ist der Restbestand der vorherigen Saison zuzüglich der für die neue Saison bestimmten Neubestellungen. Bestellmengen dürfen dabei nicht doppelt in die Bilanz eingehen.

Abbrände werden mit Datum als kumulierter Gesamtzähler erfasst. Der Saisonwert ist die Differenz zwischen dem Zählerstand am Saisonende und dem Zählerstand zu Saisonbeginn. Der Beginn eines neuen Zählabschnitts muss nachvollziehbar festgehalten werden.

### 3.3 Zeitliche Regeln

- Messwerte erhalten ein Datum ohne Uhrzeit.
- Pro Zähler und Datum ist genau ein Messwert zulässig.
- Der Erfassungsrhythmus ist monatlich; zusätzliche Ablesungen an beliebigen Tagen sind möglich.
- Wochenberichte gruppieren Messwerte konsistent nach Kalenderwochen. Ob zwingend ISO 8601 (Montag bis Sonntag) verwendet wird, bleibt eine offene Detailentscheidung.
- Das Energiejahr ist das Kalenderjahr (1. Januar bis 31. Dezember); Quartale folgen Kalenderquartalen.

### 3.4 Validierung

Vor dem Speichern erfolgen:
1. Technische Prüfung, z. B. gültiges Datum, Zahlenformat und keine unzulässigen negativen Werte.
2. Plausibilitätsprüfung, z. B. ungewöhnliche Verbrauchssprünge oder rückläufige Zählerstände.
3. Bei Auffälligkeiten muss der Nutzer den Wert ausdrücklich bestätigen.

Auffällige Werte werden nicht pauschal verworfen. Ein niedrigerer Zählerstand kann auf einen Zählerwechsel oder einen Eingabefehler hindeuten und muss entsprechend geklärt werden.

Für den Kachelofen werden Bestellmengen und Bestände auf nichtnegative Werte geprüft. Der Restbestand darf den verfügbaren Saisonbestand nicht überschreiten. Ein rückläufiger kumulierter Abbrandzähler erfordert eine nachvollziehbare Korrektur oder einen ausdrücklich dokumentierten Zählerneustart.

## 4. Zählerwechsel und Korrekturen

### 4.1 Zählerwechsel

- Der letzte Stand des alten Zählers und der Anfangsstand des neuen Zählers (üblicherweise 0) werden am Wechseltag dokumentiert.
- Alter und neuer Zähler werden als getrennte historische Zählerdatensätze geführt.
- Die Verbrauchsberechnung berücksichtigt den Wechsel ohne Unterbrechung.
- Ein niedrigerer Folgestand löst eine Prüfung bzw. Bestätigung aus; er wird nicht stillschweigend als Zählerwechsel interpretiert.

### 4.2 Korrekturen

Beide Abläufe sind möglich:
- Vorhandenen Messwert bearbeiten.
- Fehlerhaften Messwert stornieren und einen neuen anlegen.

Änderungen werden nicht spurlos überschrieben. Die Historie enthält mindestens Zeitstempel, alten und neuen Wert sowie die betroffene Entität. Stornierte Werte bleiben nachvollziehbar und fließen nicht in Berechnungen ein.
Diese Nachvollziehbarkeit gilt auch für Änderungen an Holzbestellungen, Saisonbeständen und Abbrandzählerständen.

## 5. Energie- und Berechnungslogik

### 5.1 Strom und PV

Für die Haushaltsverbrauchsberechnung gilt in Version 1 verbindlich:

**Haushaltsverbrauch = PV-Ertrag − Einspeisung + Netzbezug**

Weitere Kennzahlen:
- PV-Eigenverbrauch = PV-Ertrag − Einspeisung.
- Eigenverbrauchsquote = (PV-Ertrag − Einspeisung) / PV-Ertrag.
- Autarkiequote = (Haushaltsverbrauch − Netzbezug) / Haushaltsverbrauch.

Die kumulierten Zählerstände werden zunächst in Verbrauchs- bzw. Erzeugungsdifferenzen je Messintervall umgerechnet. Bei Nullnennern oder unvollständigen Intervallen wird keine irreführende Quote ausgegeben; stattdessen wird der Wert als nicht berechenbar gekennzeichnet.

Die kumulierte Batterieentladung wird separat ausgewiesen und nicht zusätzlich zum Haushaltsverbrauch addiert.

### 5.2 Gas

Gas wird in m³ erfasst und anhand der im jeweiligen Tarifzeitraum gültigen Faktoren umgerechnet:

**Gasverbrauch in kWh = Verbrauch in m³ × Brennwert × Zustandszahl**

Brennwert und Zustandszahl werden in der Gas-Tarifverwaltung mit Gültigkeitszeiträumen hinterlegt.

### 5.3 Wasser

Wasserverbrauch wird aus der Differenz aufeinanderfolgender Zählerstände in m³ berechnet. Liter können zusätzlich angezeigt werden.

### 5.4 Holz und Kachelofen

- Saisonaler Holzverbrauch in RM = Startbestand in RM − Restbestand am Saisonende in RM. Der Startbestand enthält bereits die für diese Saison verfügbaren Bestellungen.
- Abbrände je Saison = kumulierter Abbrandzähler am Saisonende − kumulierter Abbrandzähler am Saisonbeginn.
- Durchschnittlicher Verbrauch je Abbrand = saisonaler Holzverbrauch ÷ Abbrände der Saison.
- Gesamtpreis einer Bestellung = Bestellmenge × Preis je RM + Lieferkosten.
- Kosten je Abbrand und Energie je Abbrand werden aus Saisonverbrauch, Abbrandzahl, Bestellkosten und den Brenn-/Heizwerten abgeleitet.
- Vergleiche mit Gaspreis, Gasäquivalent und Differenz aus der bestehenden Tabelle sind als Auswertungen vorgesehen; ihre genaue Formel ist vor Implementierung festzulegen.

Bei fehlendem oder nicht positivem Abbrandzähler wird kein Verbrauch je Abbrand ausgegeben.

### 5.5 Genauigkeit und Anzeige

- Intern wird mit hoher Genauigkeit gerechnet.
- Zwischenberechnungen werden nicht vorzeitig gerundet.
- Zählerstände werden entsprechend ihrer tatsächlichen Auflösung angezeigt.
- Verbrauchswerte werden üblicherweise mit zwei Nachkommastellen angezeigt.
- Geldbeträge werden in Euro mit zwei Nachkommastellen angezeigt.
- Gas kann zusätzlich in kWh und Wasser zusätzlich in Litern dargestellt werden.

## 6. Tarifverwaltung und Kosten

Die Eingabe als Brutto- oder Nettopreis ist noch nicht ausdrücklich bestätigt und wird vor der Tarif-UI geklärt. Bis dahin darf keine Preisbasis fest einprogrammiert werden.

### 6.1 Stromtarif

- Arbeitspreis in ct/kWh.
- Monatlicher Grundpreis in €/Monat.
- Einspeisevergütung in ct/kWh.
- Gültig-ab- und optional Gültig-bis-Datum.
- Vollständige Tarifhistorie.

### 6.2 Gastarif

- Arbeitspreis in ct/kWh.
- Monatlicher Grundpreis in €/Monat.
- Brennwert und Zustandszahl.
- Gültigkeitszeiträume und Tarifhistorie.

### 6.3 Wassertarif

- Trinkwasserpreis in €/m³.
- Abwasserpreis in €/m³.
- Grundgebühren.
- Gültigkeitszeiträume und Tarifhistorie.
- Regenwassergebühren sind nicht Teil von Version 1.

### 6.4 Tarifwechsel und Kostenberechnung

- Ein Tarifwechsel erfordert einen zusätzlichen Zählerstand am Wechselstichtag.
- Verbrauch wird anhand der Messwerte den jeweiligen Tarifzeiträumen zugeordnet.
- Grundpreise werden nach tatsächlichen Kalendertagen zeitanteilig berechnet.
- Kosten werden aus Verbrauch und dem zum jeweiligen Zeitraum gültigen Tarif berechnet.
- Manuelle Rechnungsbeträge sind in Version 1 nicht vorgesehen.
- Stromkosten, Gaskosten, Wasserkosten und Einspeiseerlöse werden getrennt dargestellt; eine zusammengefasste Nettosumme ist zunächst nicht vorgesehen.

## 7. Fehlende Daten, Schätzungen und Prognosen

### 7.1 Fehlende Messwerte

- Fehlende Monatswerte werden anhand des vorherigen und nächsten tatsächlichen Messwerts zeitanteilig geschätzt, sofern die Datenlage das zulässt.
- Schätzungen sind klar als solche gekennzeichnet und von tatsächlichen Messwerten getrennt.
- Schätzwerte können manuell angepasst werden; auch diese Anpassungen werden protokolliert.
- Wird ein tatsächlicher Messwert nachgetragen, werden betroffene Schätzungen neu berechnet.
- Wochenberichte verwenden vorhandene tatsächliche Werte und zeitanteilige Schätzungen für fehlende Abschnitte.
- Wenn die notwendigen Randmesswerte fehlen, wird kein unbegründeter Verbrauchswert erfunden; der Zeitraum wird als unvollständig markiert.

### 7.2 Prognosen

Version 1 bietet einfache Hochrechnungen für Jahresverbrauch, Energiekosten und PV-Erzeugung:
- Wenn geeignete Vorjahresdaten vorhanden sind, dienen sie als saisonale Grundlage.
- Andernfalls erfolgt eine lineare Hochrechnung anhand des bisherigen Jahresverlaufs.
- Prognosen werden separat von tatsächlichen und geschätzten Werten dargestellt.

### 7.3 Datenstatus und Herkunft

Status:
- Tatsächlich.
- Geschätzt.
- Korrigiert.
- Prognostiziert.

Herkunft:
- Manuelle Eingabe.
- CSV-/Excel-Import (spätere Erweiterung).
- Automatische Datenquelle, z. B. SMA (spätere Erweiterung).

Status und Herkunft sind getrennte Eigenschaften: Ein korrigierter Messwert kann beispielsweise weiterhin manuell erfasst worden sein.

## 8. Auswertungen und Dashboard

### 8.1 Zeiträume und Vergleiche

Auswertungen:
- Woche.
- Monat.
- Quartal.
- Kalenderjahr.
- Gesamtzeitraum.

Vergleiche:
- Mit dem jeweiligen Vorzeitraum.
- Mit dem entsprechenden Zeitraum des Vorjahres.

### 8.2 Dashboard

Das erste Dashboard zeigt insbesondere:
- Stromverbrauch und Netzbezug.
- PV-Erzeugung und Einspeisung.
- Batterieentladung.
- Gas- und Wasserverbrauch.
- PV-Eigenverbrauch und Autarkie.
- Einspeiseerlöse.
- Strom-, Gas- und Wasserkosten getrennt.
- Monats- und Jahresvergleiche.

Eine spätere individuelle Konfiguration der Dashboard-Kacheln bleibt möglich.

### 8.3 Diagramme und Berichte

- Balkendiagramme für Verbrauch und Erzeugung.
- Liniendiagramme für zeitliche Entwicklungen und Kosten.
- Kreisdiagramme für geeignete Verteilungen.
- Tatsächliche und geschätzte Werte müssen visuell unterscheidbar sein.
- Ein einfacher PDF-Export gehört zu Version 1; Umfang und Inhalt des Exports werden bei der Umsetzung festgelegt.
- Aufwendig gestaltete oder mehrseitige PDF-Berichte sind nicht Teil von Version 1.

## 9. Benutzeroberfläche und Bedienung

- Modernes, minimalistisches Design mit klaren Karten und gut lesbaren Kennzahlen.
- Heller und dunkler Modus.
- Automatische Anpassung an die Geräteeinstellung sowie manuelle Umschaltung.
- MacBook: Seitenleisten-Navigation.
- iPhone: kompakte untere Navigation.
- Zentrale Suche über Messwerte, Tarife und Zeiträume.
- Zentrale Einstellungsseite plus bereichsspezifische Einstellungen.
- Interne Hinweise zu ausstehenden Ablesungen, Tarifabläufen und auffälligen bzw. fehlenden Messwerten.
- Keine E-Mail-Benachrichtigungen in Version 1.

## 10. Anmeldung und Sicherheit

- Ein Benutzerkonto.
- Anmeldung mit E-Mail-Adresse und Passwort.
- Keine Zwei-Faktor-Authentifizierung in Version 1.
- Supabase Auth ist als Authentifizierungsdienst vorgesehen.
- Zugriff von außerhalb des Heimnetzwerks über eine sichere Verbindung.
- Zugriffsregeln müssen sicherstellen, dass nur der Kontoinhaber auf seine Haushaltsdaten zugreifen kann.

## 11. Datenbank, Sicherung und Export

### 11.1 Datenbank

- Supabase mit PostgreSQL ist festgelegt.
- Das Datenmodell soll Historisierung, Korrekturen, Zählerwechsel, Datenstatus und spätere Integrationen unterstützen.

### 11.2 Backups und Exporte

Datensicherung und Datenexport sind Anforderungen. Umfang, Formate, Automatisierung, Speicherort und Wiederherstellungsverfahren werden später festgelegt. Ein automatischer wöchentlicher lokaler Export sowie eine Anzeige des Sicherungsstatus in der Anwendung sind für Version 1 noch nicht beschlossen.

## 12. Protokollierung und Fehlerbehandlung

Eine zentrale Aktivitätsübersicht protokolliert wichtige Aktionen:
- Messwerterfassungen, Korrekturen und Stornierungen.
- Tarifänderungen.
- Zählerwechsel.
- Importe und Exporte.
- Einstellungsänderungen.
- Datensicherungen.
- Relevante Systemaktivitäten.

Aktivitäts- und Änderungshistorien werden unbegrenzt gespeichert, solange das Konto besteht, vorbehaltlich zwingender gesetzlicher oder sicherheitsbezogener Löschpflichten.

Fehlerbehandlung:
- Verständliche Fehlermeldungen für den Nutzer.
- Technische Fehlerprotokolle.
- Zentrale Fehlerübersicht mit Zeitstempel, Fehlerart und Status.
- Fehler können als behoben gekennzeichnet werden.

## 13. Erweiterbarkeit und Versionierung

- Modularer Aufbau; Benutzeroberfläche, Fachlogik, Datenzugriff, Integrationen und Import/Export sind logisch getrennt.
- Spätere SMA-Integration, CSV-/Excel-Import und weitere Datenquellen sollen ohne grundlegenden Umbau möglich sein.
- Änderungen und neue Funktionen werden dokumentiert.
- Veröffentlichte Versionen erhalten eine Versionsnummer.

## 14. Noch in der technischen Planung zu konkretisieren

Die fachlichen Entscheidungen sind getroffen. Vor dem Programmieren sind insbesondere folgende Punkte technisch auszuarbeiten:
- Konkrete Frontend-/Backend-Technologien und Hosting.
- Supabase-Projektstruktur, Tabellen, Constraints und Row Level Security.
- Details der E-Mail-/Passwort-Anmeldung und Passwortzurücksetzung.
- Preisbasis (Brutto oder Netto) sowie Inhalt und Umfang des einfachen PDF-Exports.
- Offline-Cache und Aktualisierungsstrategie.
- Sicherungs- und Exportverfahren einschließlich Wiederherstellungstest.
- Zeitanteilige Schätzlogik und Behandlung unvollständiger Intervalle.
- Datenbank- und Anwendungstests für Tarifwechsel, Zählerwechsel und Korrekturen.
- Datenschutz, Protokollaufbewahrung und sichere Fehlerprotokollierung.

## 15. Umfangsbegrenzung für das private Werkzeug

Die folgenden Punkte sind keine Pflicht für Version 1, sofern kein konkreter Bedarf entsteht: automatische SMA- und Dateiimporte, komplexe Importpriorisierung, umfassendes Monitoring, aufwendige CI/CD- und Staging-Prozesse, Mehrbenutzerfähigkeit, freie Dashboard-Konfiguration und komplexe Benachrichtigungsregeln. Die Anwendung soll auf die zuverlässige manuelle Zählerstandserfassung und korrekte Verbrauchs-/Kostenberechnung ausgerichtet bleiben.

## 16. Umsetzungsgrundsatz

Die Umsetzung beginnt erst nach Überführung dieser Anforderungen in ein geprüftes Datenmodell und eine konkrete technische Architektur. Die erste Entwicklungsstufe konzentriert sich auf Anmeldung, Datenmodell, manuelle Messwerterfassung, Kachelofen-Bestellungen und Tarifverwaltung. Anschließend folgen Berechnungen einschließlich Saisonbilanz und Kennzahlen je Abbrand, Dashboard, Auswertungen, einfacher PDF-Export und Sicherungsfunktionen.
