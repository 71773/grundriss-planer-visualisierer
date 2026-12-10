# Grundriss-Planer und Visualisierer

Offline-Planer (eine HTML-Datei) für das Haus in Chavakachcheri North, Jaffna, Sri Lanka (9.673839, 80.170908).
Öffnen per Doppelklick im Browser, keine Installation, kein Internet nötig.

- `Grundriss-Planer Haus.html` – aktuelle Version
- `releases/` – eingefrorene Versionen als Rückfallebene (V4.7 unverändert)
- Entwürfe (JSON) werden getrennt vom Programm gespeichert, nicht in diesem Ordner überschrieben.

## Versionen
| Version | Inhalt |
|---|---|
| V4.7 | Ausgangsstand (Leuchtenreihen, Raster, Mehrfachauswahl, 3D-Licht) |
| V4.8 | Ladeschutz für Entwürfe, Ebene «Geräte und Anschlüsse», Split-Klima mit Raum/Zone, Kühllast Jaffna, Angebotsvergleich |
| V4.9 | Wandansichten mit Massen, Planstände (eingefroren, Prüfsumme), nummerierte Fragen mit Status, Wasserweg (Gefälle, Ablauf, Rinne, Fallrohr) |
| V5.0 | Übergabepaket (PDF) je Planstand und OG-Variante, Klimaliste, Elektro- und Beleuchtungsplan mit Geräten, Hinweise mit «Im Plan anzeigen», PV-Vorbereitung, Verbraucher und Notstrom |
| V5.0.1 | Korrektur: PV-Flächen verdecken keine Möbel mehr. «Ansicht & Raster» → «PV-Ebene» (Automatisch / Als Hintergrund / Ausgeblendet), im Solar-Werkzeug Modus «PV-Objekt auswählen / verschieben» mit Eckgriffen, eigenes Blatt «PV-Plan» im Übergabepaket unabhängig von der Bildschirmansicht |
| V5.0.2 | 3D-Ansicht zeigt Steckdosen, Geräteanschlüsse, LAN, Klima innen/aussen, Deckenventilatoren sowie Schalter, Dimmer, Melder und Auslässe (Schalter «Geräte» in der 3D-Leiste, gewähltes Gerät blau). Steckdosensymbol im Plan beim Herauszoomen mindestens ca. 7 px |
| V5.1 | Treppen-Werkzeug (gerade, L, U, Spindeltreppe Beton) mit Prüfprofil UDA, Kopfhöhe, Austritt und Konflikten je OG-Variante; Luftraum/Galerie im OG mit automatischen Geländern, 3D-Durchblick, Netto-Flächen, EG-Zusatzvolumen je Kühlzone, Pendelhöhe unter Luftraum, Architektenfrage mit vermasstem Planausschnitt – siehe `docs/TREPPEN_LUFTRAUM.md` |
| V5.1.1 | Exakte Schnittflächen (statt Raster), Fragenfilter im Übergabepaket nach Planstand, Variante und Status, lesbares Detailblatt mit gerichteten und kürzesten Abständen, Prüfprofil mit amtlicher UDA-Quelle, Kopfhöhe vorbehaltlich Unterzüge, Türschwenkbereich und Teilüberschneidungen von Stützen – Vorher/Nachher in `docs/V5.1.1_AENDERUNGEN.md` |
| V5.2 | Variantenvergleich nebeneinander oder überlagert (gleicher Massstab, synchron, Kennwerte A/B/B − A, Blatt im Übergabepaket), Werkzeuggruppen, Katalogsuche mit «Zuletzt verwendet», Wandabstand für Möbel, Ebenen «Bearbeitbar / Sichtbar und gesperrt / Ausgeblendet», dauerhafte Masslinien, aufklappbare Bereiche, Smartphone/Tablet mit aufziehbarem Eigenschaftenfeld und «Nur ansehen», Paketvorlagen Familie/Architekt/Elektriker mit Vorschau – siehe `docs/V5.2_AENDERUNGEN.md` |
| V5.3 | Vermasster Gebäudeschnitt (Werkzeug «Schnitt», Taste B: geschnittene und sichtbare Bauteile, Decke, Treppe, Podest, Geländer, Dach, Koten und lichte Höhen, Unterzug nur als Annahme, Blatt im Übergabepaket) und Innenkamera (Werkzeug «Kamera», Taste C: gespeicherte Blickpunkte für alle Varianten, typische Blickpunkte, Bild-Export, Blatt «Innenansichten», Kameras in «Nur ansehen») – siehe `docs/V5.3_AENDERUNGEN.md` |
| V5.4 | Lieferung 1 des Folgeauftrags ab V5.3: Öffnungen im Schnitt an den echten Kanten, gleiche Deckenunterkante (FFB OG − 15 cm) in Kamera/3D und Schnitt, «Galerie → Luftraum» wenn das Sofa nicht sichtbar ist, PNG-Name mit Variante; Rechtsklick beendet Werkzeuge, Fangabstand 1 mm…10 cm bzw. ⅛"…1' getrennt vom sichtbaren Raster, Alt bzw. «Frei platzieren», Raumflächen genau bearbeiten – siehe `docs/V5.4_AENDERUNGEN.md` |
| V5.5 | Lieferung 2 des Folgeauftrags ab V5.3: Werkzeug-Reiter Bauen/Einrichten/Haustechnik/Prüfen, Panel-Reiter Objekt/Räume/Ansicht/Hilfe, einklappbare und breitenverstellbare Leisten, Ansichten Architektur/Elektro/Klima-Wasser/Alle mit Beschriftungs-Vorrang, Hilfe «So geht's» mit Suche; Architekten-PDF EN/TA aus demselben Planstand (Hinweis-, Mass-, Fassadenleitungs- und Rückmeldeblatt, Kennungen, ⅛″, Glossar, Fachprüfungsstatus); Fassadenleitungen FW/AW/KM/KD; «Auflager ungeklärt – Tragwerk prüfen» als verortete Fragen; Masslinien mit Massbezug – siehe `docs/V5.5_AENDERUNGEN.md` |

## Entwicklung
- Quelle: `src/src.html` (+ eingebettete Ressourcen `src/assets/`), bauen mit `python3 src/build.py`
- Änderungen je Version als Patch-Skript `src/patch_v*.py` (wendet sich auf `src/src.html` an), danach bauen
- Prüfungen: `tests/` (Playwright, Chrome); Altprüfungen V4.3–V4.7 über `tests/run_legacy.sh`
- Regressionstest PV/Möbel-Auswahl: `python3 tests/test_pv_auswahl.py` (Debug-Build `python3 src/build.py test-output/dbg.html --debug` vorher erzeugen); mit `--ref` läuft dieselbe Klickfolge gegen V5.0 und zeigt den alten Fehler
- Regressionstest Geräte im 3D: `python3 tests/test_geraete_3d.py`
- Regressionstest Luftraum und Treppen: `python3 tests/test_luftraum_treppe.py`
- Abnahmetest V5.1.1: `python3 tests/test_v511.py` (Vergleichswerte gegen V5.1 brauchen `test-output/dbg51ref.html`, gebaut aus dem V5.1-Stand)
- Abnahmetest V5.5: `python3 tests/test_v55.py` (Referenzprojekt grundriss-haus_2026-11-30, Oberfläche bei 1366×768, 1920×1080, 125 %, Tablet, Smartphone)
- Abnahmetest V5.4: `python3 tests/test_v54.py` (Referenzprojekt grundriss-haus_2026-11-30)
- Ab V5.5 öffnen die Tests vor einem Klick den Reiter, in dem das Bedienelement liegt (`tests/tabnav.py`, wird von `tests/common.py` und `tests/run_legacy.sh` geladen)
- Abnahmetest V5.3: `python3 tests/test_v53.py` (Schnitt gegen Referenzgeometrie, Kamera durch Galerie/Decke, JSON-Rundlauf, Familien- und Architekten-PDF)
- Abnahmetest V5.2: `python3 tests/test_v52.py` (Desktop, 768 px, 390 px; erzeugt Familien- und Elektriker-PDF aus demselben Planstand)
- Methode Kühllast: `docs/KUEHLLAST.md`

## Entwürfe sichern
- Der Planer speichert automatisch im Browser. Für eine Sicherung ausserhalb: «Datei» → «Projekt herunterladen (JSON)».
  Die JSON-Datei enthält auch alle Planstände.
- Kann ein gespeicherter Entwurf nicht geöffnet werden, bleibt er unverändert; der Planer bietet an, die Originaldaten als Datei zu sichern.
- Vor einer Datenmigration legt der Planer einmalig eine Kopie im Browser ab (`grundriss-yarl-v1-vor-<Version>`).
