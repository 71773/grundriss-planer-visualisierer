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

## Entwicklung
- Quelle: `src/src.html` (+ eingebettete Ressourcen `src/assets/`), bauen mit `python3 src/build.py`
- Prüfungen: `tests/` (Playwright, Chrome); Altprüfungen V4.3–V4.7 über `tests/run_legacy.sh`
- Methode Kühllast: `docs/KUEHLLAST.md`

## Entwürfe sichern
- Der Planer speichert automatisch im Browser. Für eine Sicherung ausserhalb: «Datei» → «Projekt herunterladen (JSON)».
  Die JSON-Datei enthält auch alle Planstände.
- Kann ein gespeicherter Entwurf nicht geöffnet werden, bleibt er unverändert; der Planer bietet an, die Originaldaten als Datei zu sichern.
- Vor einer Datenmigration legt der Planer einmalig eine Kopie im Browser ab (`grundriss-yarl-v1-vor-<Version>`).
