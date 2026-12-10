# Testbericht V5.5 (Lieferung 2)

Datum: 10.12.2026 · Build: `Grundriss-Planer Haus.html` = `releases/Grundriss-Planer Haus_V5.5.html` · Chromium (Playwright), Linux
Referenzprojekt: `tests/fixtures/projekt_ref_2026-11-30.json` (identisch mit der hochgeladenen Datei grundriss-haus_2026-11-30.json), V5.0-Kopie `tests/fixtures/projekt_v50_kopie.json`.

## Abnahmetest V5.5: 65 OK, 0 Fehler

Ausgabe: `test-output/test_v55_ausgabe.txt`.

| Abschnitt | Prüfungen |
|---|---|
| 1 Werkzeuge links | Auswahl und Messen fest, vier Reiter, nur Werkzeuge des aktiven Reiters (Rest unter «Weitere»), Taste W wechselt Reiter, aktiver Reiter erkennbar |
| 2 Rechtes Panel | nur Objekt sichtbar; Räume auf Abruf; Auswahl schaltet auf Objekt; Kürzel nicht mehr im Standardpanel |
| 3 Leisten | rechte Leiste ein-/ausklappen (Plan-Mitte unverändert), linke Leiste ein-/ausklappen, Breite ziehen und gespeichert (450 px) |
| 4 Ansichten | Architektur ohne Leuchten, Elektro mit Leuchten; «Alle»: keine Fachbeschriftung über Raumtexten; Geometrie unverändert |
| 5 3D | Geschossanzeige unter der Kameraleiste, Ansichtsleiste aus; gleicher Planausschnitt nach Rückkehr |
| 6 Hilfe | Suche «Raum einfärben», «Tür setzen», «frei verschieben», «Plan für den Architekten», «Leitung an der Fassade» → richtiger Ablauf; Erstnutzer-Ablauf: Tür über Hilfe gesetzt, Rechtsklick beendet, Architekten-PDF-Dialog mit Vorlage Architekt gefunden |
| 7 Einheiten | 3,048 m = 10′ 0″; 914,4 mm = 3′ 0″; ⅛″; 1′ 11,97″ → 2′ 0″; 5′ 7⅜″; Eingabe «10' 0 1/8"», «3' 4⅝"», «914.4 mm», «3.048 m» exakt; 100 ft² = 9,290304 m²; Sprach-/Einheitenwechsel ohne Geometrieänderung |
| 8 Glossar | HWR, Sami Room (DE/EN/TA), [DE]-Markierung, eigener Glossarbegriff, Raumkennungen vollständig und eindeutig |
| 9 Tragwerk | Legende DE/EN, verortete Fragen mit OG-Wnn (EN/TA), Beispielfrage stützenfreies Wohnzimmer, gleiche Nummer im Plan und in der Liste, Vorschlagsvariante (Original unverändert), Rückgängig |
| 10 Fassadenleitungen | nur Aussenwände; Fassadenansicht; Rechtsklick nimmt Punkt zurück; FL-01 gespeichert (Art, Punkte, Rückmeldung, Bauherrenwunsch); Geschosswechsel; Sichtbarkeit je Ansicht und Geschoss; 4 Arten in Graustufen unterscheidbar; getrennt schaltbar; Rückgängig |
| 11 Masslinien | Achsmass Bad 1 9′ 2″ = 2,794 m mit Bezeichnung «Achse» |
| 12 Speichern | JSON-Rundlauf (auch direkt nach einer Änderung), 5 Varianten |
| 13 Altprojekt | V5.0-Projekt lädt ohne Fehler, Kennungen ergänzt |
| 15 Druckseiten | Pakete Architekt EN (19 S.), Architekt TA (19 S.), Familie DE (8 S.), mit Galeriekopie, Schnitten A–A/B–B, 3 Kamerabildern, Fragen und Leitung: 0 überlappende Beschriftungen |
| 14 Layout | 1366×768, 1920×1080, 125 % (1536×864), Tablet 1024×768, Smartphone 390×844: keine überlappenden oder abgeschnittenen Bedienelemente, Fokusrahmen sichtbar |

## Regression: alle bestanden

Datei: `test-output/Regression_V5.5.txt`.

| Suite | Ergebnis |
|---|---|
| test_v55 | 65/65 |
| test_v54 | 35/35 |
| test_v53 | 38/38 |
| test_v52 | 52/52 |
| test_v511 | 36/36 |
| test_luftraum_treppe | 46/46 |
| test_geraete_3d | 11/11 |
| test_pv_auswahl | 23/23 |
| test50, test49, test48, test_load | keine Fehler |
| Altsuiten t16, t16b, t16c, t15_47, t14d_47, t12f_47, t13c_47, t5g_47, t11e_47 | keine Fehler |

Bewusst angepasste Alt-Tests (gewollte Änderungen, keine Fehler im Programm):

- **Alle Tests**: Vor einem Klick wird der Reiter (bzw. «Weitere») geöffnet, in dem das Bedienelement liegt (`tests/tabnav.py`). Das Programm selbst bleibt unverändert.
- **test_v52**:
  - Reiter statt Klappgruppen.
  - Arbeitet in der Ansicht «Alle», weil «Architektur» Leuchten ausblendet.
  - Sichtbarkeitsprüfung ohne Reiterwechsel.
- **test_v53**: Werkzeuge Schnitt/Kamera im Reiter «Prüfen».
- **test_pv_auswahl**: Die erwartete JSON enthält die einmalig ergänzten Raumkennungen (EG-Rnn/OG-Rnn).
- **test48**: Der Kondensat-Endpunkt lag 0,5 ft ausserhalb des Plans. Der Klick traf das rechte Panel; in V5.4 war dort eine leere Fläche, in V5.5 liegt dort der Knopf «Aussengerät». Der Punkt liegt jetzt im Plan (41,75 statt 42,5 ft).

## Frühere Berechnungen: unverändert

Vergleich V5.4 ↔ V5.5 auf dem Referenzprojekt, 5 Varianten und der Galeriekopie (`/tmp/cmp55.py`):

- Flächen, Lufträume, EG-Volumen, Kühllasten je Zone und Variante, Treppenprüfung UDA.
- **0 Abweichungen**.

## Beispiel und PDFs

- Planstand «R1» aus dem Referenzprojekt, Variante «Ellil Variante, Terrasse hinten». JSON: `test-output/projekt_v55_beispiel.json`.
- Bearbeitungen (ausdrücklich, als Planstand festgehalten):
  - 5 typisierte Masslinien an Bad 1.
  - Frage 1 Bad 1 (Massbezug).
  - Fragen 2 und 3 «Auflager ungeklärt» (OG-W01, OG-W02).
  - Frage 4 «Wie lässt sich das EG-Wohnzimmer … stützenfrei halten?»
  - Fassadenleitungen FL-01…FL-04.
  - Schnitte A–A und B–B.
- `V5.5_Architekt_EN.pdf` und `V5.5_Architekt_TA.pdf`:
  - je 19 Seiten, gleicher Planstand (gleiche Prüfsumme auf jeder Seite), gleiche Variante.
  - Inhalt: Hinweise S. 2, vermasste Grundrisse S. 3/5, Schnitte S. 8/9, Fragen S. 13, Massliste S. 14, Fassadenleitungen S. 15–17, Rückmeldeblatt S. 18/19.
- Geprüft auf den gerenderten Seiten:
  - Text-Überlappungen: 0 (EN und TA).
  - Deutsche Restwörter: keine. Ausnahme ist der von Ellil vergebene Variantenname «Ellil Variante, Terrasse hinten», der als Eigenname bleibt.
  - Tamil: 16 408 tamilische Zeichen im TA-PDF, Schrift eingebettet (PlanTamil = Tamil-Untermenge von FreeSans, im PDF als «FreeSans», emb yes); Zeilenumbrüche der Fragen- und Hinweisseiten visuell geprüft.
  - Legenden und Masse in ft/in (⅛″) mit m.
- Kontrollmasse:
  - 3,048 m = 10′ 0″, 914,4 mm = 3′ 0″.
  - Bad 1: Achse 9′ 2″ (2,794 m), Licht 8′ 8″ (2,642 m), Aussen 9′ 8″ (2,946 m), Vorsprung 6′ 5″ (1,956 m).

## Nicht durchgeführt / offen

- UX-Test mit einer realen Erstnutzerin bzw. einem realen Erstnutzer. Die Vorlage liegt in `docs/UX_ABNAHME_V5.5.md`.
- Fachprüfung der englischen und tamilischen Texte durch eine Fachperson. Im PDF steht dafür «open».
- Browser ausser Chromium (Firefox, Safari) nicht getestet.
