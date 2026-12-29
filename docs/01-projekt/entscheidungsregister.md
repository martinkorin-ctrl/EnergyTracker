# Entscheidungsregister

**Stand:** 22.12.2026  
**Zweck:** Zentrale, konsolidierte Ablage der Entscheidungen aus der schrittweisen Anforderungs- und Architekturklärung.

Dieses Register hält die Ergebnisse fest, nicht jede einzelne Multiple-Choice-Frage im Wortlaut. Fachliche Anforderungen in `docs/02-fachkonzept/anforderungen-version-1.md` bleiben maßgeblich. Bei Widersprüchen gilt: ausdrücklich bestätigte Nutzerentscheidung vor früherer Annahme oder technischer Empfehlung.

## Leitentscheidung: privates Werkzeug statt komplexer Plattform

EnergyTracker ist ein kleines, privates Werkzeug zur Erfassung von Zählerständen und zur Auswertung von Energieverbrauch und Kosten für einen Haushalt. Die technische Umsetzung soll zuverlässig, verständlich und wartbar sein. Zusätzliche Architektur- und Betriebsfunktionen werden nur umgesetzt, wenn sie für diesen Zweck tatsächlich nötig sind.

Version 1 konzentriert sich auf manuelle Eingabe, korrekte Berechnungen, Tarifverwaltung, Dashboard und Auswertungen. Automatische Datenimporte und die SMA-Anbindung sind ausdrücklich zurückgestellt.

## Phase 1 – Fachliche Anforderungen

Die fachlichen Entscheidungen sind in den folgenden Dokumenten konkretisiert:

- `../02-fachkonzept/anforderungen-version-1.md`
- `../02-fachkonzept/energien.md`
- `../02-fachkonzept/tarifverwaltung.md`
- `../02-fachkonzept/pv-anlage.md`
- `../02-fachkonzept/zaehlerverwaltung.md`
- `../02-fachkonzept/auswertungen.md`

Wesentliche bestätigte Ergebnisse:

- Ein Benutzer, ein Haushalt; Nutzung auf MacBook und iPhone, auch außerhalb des Heimnetzes.
- Manuelle, getrennte Eingabemasken für Strom-Netzbezug, Einspeisung, PV-Erzeugung, Batterieentladung, Gas und Wasser.
- Kumulative Zählerstände; monatliche Erfassung als Regelfall, zusätzliche Ablesungen jederzeit.
- Gas in m³ mit Umrechnung in kWh über Brennwert und Zustandszahl.
- Wasser in m³; Strom und PV in kWh.
- Zählerwechsel mit getrennten historischen Zählern und dokumentiertem Wechsel; niedrigere Folgestände nicht automatisch als Wechsel interpretieren.
- Korrekturen und Stornierungen bleiben nachvollziehbar.
- Tarifhistorie; Tarifwechsel mit zusätzlichem Ablesewert am Stichtag.
- Kosten werden aus Verbrauch und gültigem Tarif berechnet. Keine manuelle Rechnungsbetragseingabe, keine Gutschriftenverrechnung und keine Verrechnung von Einspeiseerlösen mit Energiekosten.
- Strom-, Gas- und Wasserkosten sowie Einspeiseerlöse getrennt ausweisen.
- Verbindliche Haushaltsverbrauchsformel: PV-Ertrag − Einspeisung + Netzbezug. Batterieentladung wird separat ausgewiesen und nicht zusätzlich addiert.
- Auswertungen für Woche, Monat, Quartal, Kalenderjahr und Gesamtzeitraum.
- Fehlende Monatsabschnitte zeitanteilig schätzen, soweit fachlich möglich; tatsächliche und geschätzte Werte sichtbar unterscheiden.
- Einfache Jahresprognosen; Vorjahres-Saisonverlauf nutzen, sofern genügend Daten vorhanden sind, sonst lineare Hochrechnung.
- Holz/Kachelofen ist ein eigener V1-Bereich: Bestellungen in RM samt Holzart und Kosten, saisonale Start-/Restbestände sowie kumulierte Abbrände; Saisonverbrauch und Kennzahlen je Abbrand werden berechnet.
- Ein einfacher PDF-Export gehört zu Version 1; aufwendig gestaltete Berichte nicht.
- Offline zuvor geladene Inhalte lesen; in Version 1 keine Offline-Eingabe.
- Datensicherung und Export sind erforderlich; konkreter Weg, Formate und Automatisierung werden später festgelegt.

## Phase 2 – Technische und organisatorische Entscheidungen

Die Nummern entsprechen der Reihenfolge der Architekturfragen. Die Kurzfassung hält das Ergebnis fest.

### Datenmodell und Berechnungen (1–10)

1. Einheitliches Messwert-Grundmodell mit eindeutiger Kennzeichnung des jeweiligen Messkanals.
2. Originale Messwerte sind maßgeblich; Verbräuche werden daraus berechnet und bei Bedarf zwischengespeichert.
3. Messkanäle sind unabhängig; eine optionale Zuordnung zu einem physischen Gerät ist möglich.
4. Zählergenerationen werden getrennt historisiert und über einen Zählerwechsel verknüpft.
5. Tarife werden als Versionen mit Gültigkeitszeiträumen geführt.
6. Gemeinsame technische Tarifstruktur mit energieträgerspezifischen Komponenten.
7. Kosten werden aus Verbrauch und Tarifhistorie berechnet; Ergebnisse können zwischengespeichert und neu berechnet werden.
8. Verbrauchszeiträume werden chronologisch aus Messwerten abgeleitet.
9. Schätzungen werden berechnet und bei nachgetragenen Ist-Werten aktualisiert.
10. Fachliche Änderungen werden nachvollziehbar protokolliert; technische Ereignisse bleiben getrennt.

### Plattform, Datenbank und Entwicklung (11–34)

11. Supabase Auth und PostgreSQL mit Zugriffsschutz auf Datenbankebene (RLS).
12. Ursprünglich drei getrennte Umgebungen vorgesehen; für das private Tool nur einführen, wenn der konkrete Entwicklungsbedarf es rechtfertigt.
13. Datenbankänderungen sollen versioniert und reproduzierbar dokumentiert werden.
14. Backups und Wiederherstellung sind erforderlich; Umfang und Automatisierung pragmatisch halten.
15. CSV-/JSON-/XLSX-Export als gewünschte Datenportabilität; konkrete Formate nach tatsächlichem Bedarf umsetzen.
16. Dateiimporte sind nicht Teil von Version 1.
17. Messdaten erhalten ein Datum; technische Protokollzeitpunkte können Zeitstempel verwenden.
18. Hohe interne Rechengenauigkeit; Rundung erst bei Anzeige.
19. Plausibilitätsprüfungen erkennen Auffälligkeiten, ohne Werte stillschweigend zu verwerfen.
20. Zeitanteilige Schätzungen berücksichtigen tatsächliche Zeiträume und geeignete saisonale Informationen.
21. Fachliche Bereiche werden modular, aber nicht unnötig kleinteilig strukturiert.
22. Betroffene Berechnungen werden bei Änderungen aktualisiert; eine einfache Möglichkeit zur vollständigen Neuberechnung bleibt vorgesehen.
23. Berechnungsregeln sollen dokumentiert und bei relevanten Änderungen nachvollziehbar versioniert werden.
24. Datenzugriff und sensible Änderungen werden an geeigneter Stelle serverseitig abgesichert.
25. Fehler sollen verständlich angezeigt und für die Fehlersuche protokolliert werden; kein überdimensioniertes Fehler-Management-System.
26. Zusammengehörige Datenänderungen sollen konsistent gespeichert werden.
27. Umfangreiches technisches Monitoring ist für Version 1 nicht erforderlich.
28. Sinnvolle Datenbankindizes und einfache Performance-Prüfungen genügen.
29. Automatisierte Tests für wichtige Berechnungen und Abläufe.
30. Veröffentlichung erst nach grundlegender Prüfung; kein komplexer mehrstufiger Release-Prozess nötig.
31. Datenbankänderungen müssen bestehende Daten berücksichtigen.
32. Technische Dokumentation soll Installation, Datenmodell, Berechnungen und wichtige Entscheidungen erklären.
33. Abhängigkeiten möglichst klein und gut gewartet halten.
34. Zugangsdaten und Geheimnisse nicht in GitHub speichern.

### Anmeldung und Sicherheit (35–42)

35. E-Mail-/Passwort-Anmeldung; keine Zwei-Faktor-Authentifizierung für Version 1.
36. Passwortzurücksetzung über den üblichen E-Mail-Link.
37. Angemessener Schutz vor missbräuchlichen Anmeldeversuchen.
38. Sitzungen sicher verwalten; keine unnötig komplexe Geräteverwaltung.
39. HTTPS und übliche Web-Sicherheitsmaßnahmen.
40. Supabase Row Level Security schützt Haushaltsdaten.
41. Eingaben server- und fachseitig validieren; auffällige Werte mit Bestätigung behandeln.
42. Datenzugriffe effizient halten, ohne vorzeitige Optimierung.

### Frontend und Bedienung (43–61)

43. Klassische Trennung aus Next.js/React-Frontend, Fachlogik und Supabase-Datenhaltung.
44. TypeScript für die Anwendung; Python bleibt eine mögliche spätere Ergänzung, ist für Version 1 nicht nötig.
45. Responsive HTML-basierte Webanwendung für MacBook und iPhone.
46. Tailwind CSS plus bei Bedarf eigenes CSS.
47. Wiederverwendbare Komponenten plus gezielte eigene Komponenten.
48. Bewährte Diagrammbibliothek für übliche Verbrauchs- und Kostenverläufe.
49. PWA-Ansatz; Installation auf dem iPhone ist erwünscht.
50. Responsive Navigation: Seitenleiste am MacBook, kompakte Navigation am iPhone.
51. Festes, später erweiterbares Dashboard statt frei konfigurierbarer Kachelplattform.
52. Eingabeformulare passend zum jeweiligen Energie-/Messbereich.
53. Fehlermeldungen möglichst direkt am betroffenen Eingabebereich.
54. Kurze Hilfetexte zu fachlichen Begriffen.
55. Darstellung auf iPhone und MacBook prüfen.
56. Safari, Chrome und Firefox berücksichtigen.
57. Veröffentlichung kontrolliert und erst nach Tests.
58. Grundlegende Erreichbarkeit und Fehler nachvollziehen; kein umfassendes Monitoring.
59. Dokumentation aktuell halten, aber auf das Projektmaß beschränken.
60. Format-, Typ- und Funktionstests vor wichtigen Änderungen.
61. GitHub als Versionsverwaltung; für das private Projekt genügt ein einfacher, sauberer Arbeitsablauf.

### Codeorganisation und Datenqualität (62–80)

62. Fachlich getrennte Module für Strom/PV, Gas, Wasser, Tarife, Berechnungen, Dashboard und Datenverwaltung.
63. Gemeinsame Hilfsfunktionen für Datum, Einheiten, Formatierung und Validierung.
64. Wiederverwendbarer Datenzugriff statt verteilter SQL-Logik.
65. Datenbankänderungen über versionierte Migrationen; einfache kontrollierte Ausführung.
66. Vor Änderungen Daten sichern; riskante Änderungen nicht blind zurückrollen.
67. Migrationen auf Erhalt von Messwerten, Tarifen und Beziehungen prüfen.
68. Berechnungsergebnisse müssen anhand der Eingabewerte und Tarifversion nachvollziehbar sein.
69. Originalmesswerte dauerhaft erhalten; berechnete Werte bei Bedarf zwischenspeichern.
70. Relationales, möglichst normalisiertes Datenbankschema ohne unnötige Abstraktion.
71. Messwerte mit ID, Messkanal, Datum, Herkunft und Korrekturbezug verwalten.
72. Doppelte Messwerte je Messkanal und Datum erkennen; nicht still überschreiben.
73. Abweichende Werte als mögliche Korrektur vorlegen und erst nach Bestätigung übernehmen.
74. Quellenpriorisierung ist für manuelle Version 1 nicht relevant; bestätigte Werte nicht automatisch überschreiben.
75. Löschungen nachvollziehbar gestalten; wichtige Datensätze nicht unbemerkt endgültig entfernen.
76. Wiederherstellungen vor Übernahme prüfen und protokollieren.
77. Auffällige Messwerte erfordern eine Bestätigung.
78. Bestätigte ungewöhnliche Werte bleiben in normalen Auswertungen enthalten und werden gekennzeichnet.
79. Ein erster Messwert wird gespeichert; Verbrauch entsteht erst mit einem geeigneten zweiten Messwert.
80. Schätzwerte können in Diagrammen ein- und ausgeblendet werden.

### Auswertungen und Bedienlogik (81–103)

81. Zählerwechsel in Zeitverläufen markieren.
82. Tarifwechsel in Kostenverläufen kenntlich machen.
83. Kostenansichten können tatsächliche und geschätzte Werte getrennt bzw. gemeinsam zeigen.
84. Grundpreise werden nach tatsächlichen Kalendertagen zeitanteilig verteilt.
85. In Version 1 ein einheitlicher Einspeisevergütungssatz; keine komplexe historische Staffelung.
86. Keine Gutschriften- oder Rechnungsverrechnungslogik; Kosten und Einspeiseerlöse getrennt.
87. Kosten sollen aus Verbrauch, Tarif, Arbeitspreis und Grundpreis nachvollziehbar sein.
88. Vergleiche zeigen absolute und spezifische Kosten sowie Verbrauchsänderungen.
89. Vergleichszeiträume sind frei wählbar.
90. Ungewöhnliche Verbrauchsentwicklungen dürfen Hinweise auslösen, aber Daten nicht verändern.
91. Hinweise erscheinen im Dashboard bzw. in einer einfachen Meldungsübersicht.
92. Hinweise können als gelesen/erledigt markiert werden.
93. Wiederkehrende Hinweise dürfen übersichtlich gruppiert werden; keine komplexe Ereignisplattform.
94. Prognosen zeigen Ist-Verlauf und Hochrechnung bis Jahresende getrennt.
95. Prognosequalität hängt von vorhandener Datenmenge ab und wird bei dünner Datenlage kenntlich gemacht.
96. Prognosen können später mit Ist-Werten verglichen werden; einfache Umsetzung genügt.
97. Dashboard aktualisiert beim Öffnen bzw. manuellen Aktualisieren; kein ständiges Polling.
98. Diagramme aggregieren passend zum gewählten Zeitraum; Detailwerte bleiben aufrufbar.
99. Synchronisation über Supabase; Offline-Lesen nur für bereits geladene Daten.
100. Bei seltenen Synchronisationskonflikten keine stille Überschreibung.
101. Nach Verbindungsrückkehr Daten kontrolliert aktualisieren.
102. Versionsnummer und letztes Update in den Einstellungen anzeigen.
103. Bei einem Fehler möglichst nur den betroffenen Bereich beeinträchtigen; einfache verständliche Fehlermeldung.

### Sicherung, Qualität und Erweiterbarkeit (104–109)

104. Regelmäßige Supabase-Backups und nachvollziehbare Wiederherstellungspunkte; zusätzliche lokale Sicherungen nach einfachem, realistischem Verfahren.
105. Automatisierte Funktionstests plus Sichtprüfung auf MacBook und iPhone.
106. Veröffentlichung erst nach erfolgreicher Prüfung und eigener Freigabe.
107. Modularer Aufbau soll spätere Ergänzungen nicht verhindern, aber keine Plattform für hypothetische Erweiterungen bauen.
108. Adapter für externe Datenquellen sind eine spätere Option, nicht Bestandteil von Version 1.
109. Automatisierte Importe sind zurückgestellt.

### Spätere Importthemen – ausdrücklich nicht Teil von Version 1 (110–116)

110. Für automatische Importe wurden Wiederholungsversuche als gewünschtes Verhalten gewählt.
111. Ein überlappender Importzeitraum soll verspätete/korrigierte Daten erkennen.
112. Unterschiedliche Original-Messintervalle sollen erhalten bleiben; Verdichtung erfolgt für Auswertungen.
113. Fehlende Intervalle sollen als Datenlücken erkannt werden; Schätzungen nur bei fachlich geeigneter Grundlage.
114. Automatische Zeitstempel sollen UTC und zusätzliche Zeitzoneninformation nutzen.
115. Importzeitpläne sollen später je Datenquelle konfigurierbar sein.
116. Eine spätere dynamische Quellenpriorisierung wurde gewählt; keine automatische Überschreibung bestätigter Werte.

Diese Punkte sind dokumentierte Zukunftsentscheidungen, aber lösen keine Implementierung in Version 1 aus.

### Abschluss und Umfangsbegrenzung (117–122)

117. Version 1 priorisieren; spätere Funktionen nur grob berücksichtigen.
118. Datenbankschema vollständig mit Tabellen, Feldern, Datentypen, Schlüsseln, Beziehungen, Indizes, Regeln und Beispieldaten dokumentieren.
119. Technische und fachliche Bedeutung, Berechnungsbeispiele, Validierungen und Anwendungsfälle gemeinsam dokumentieren.
120. Erweiterte technische und fachliche Datenprüfungen; kein umfassendes Überwachungssystem.
121. Vollständige Testszenarien für wichtige Abläufe, Grenz- und Fehlerfälle.
122. Datenbankänderungen als versionierte Migrationen in GitHub führen und kontrolliert anwenden.

## Noch nicht verbindlich geklärte Punkte

Frühere Dokumentfassungen enthalten einzelne Annahmen, die nicht als bestätigte Nutzerentscheidung behandelt werden dürfen. Vor ihrer Umsetzung klären oder bewusst einfach entscheiden:

- Ob Tarifpreise grundsätzlich brutto eingegeben werden.
- Inhalt und Umfang des einfachen PDF-Exports.
- Ob Wochenberichte zwingend ISO-Wochen verwenden.
- Konkrete Hosting-Plattform und Deployment-Verfahren.
- Umfang, Formate und Automatisierung der Sicherungs- und Exportfunktionen.
- Welche Offline-Daten tatsächlich zwischengespeichert werden.

## Änderungsgrundsatz

Bei jeder späteren Änderung wird geprüft, ob sie eine bestätigte fachliche Entscheidung betrifft. Änderungen an bestätigten Regeln werden in diesem Register und in den betroffenen Fach-/Technikdokumenten nachvollziehbar aktualisiert.
