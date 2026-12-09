# Treppen und Luftraum (ab V5.1)

## Grundsätze

- **Treppen** stehen im Erdgeschoss und gelten für alle OG-Varianten. Dazu gehören Lage, Form und Treppenöffnung.
  - Beim Verschieben prüft der Planer Konflikte in allen OG-Varianten und nennt dabei den Variantennamen.
- **Luftraum / Galerie** gehört zur jeweiligen OG-Variante (`og[i].voids`).
  - Er darf die Treppenöffnung berühren oder überlappen.
  - Die gemeinsame Fläche wird nur einmal abgezogen.
  - An der gemeinsamen Kante entsteht kein Geländer.
- **Bauzustand:** offen. Architekt und Tragwerksplaner müssen die Öffnung anhand des tatsächlichen Bauzustands beurteilen (Randträger, Bewehrung, Auflager). Die Schaltfläche «Frage an Architekt» erzeugt dazu eine Frage. Im Übergabepaket kommt ein vermasster Planausschnitt hinzu, mit den Öffnungsmassen und den Abständen zur nächsten Wand bzw. Stütze.

## Treppentypen

| Typ | Datenfeld `type` | Besonderheiten |
|---|---|---|
| Gerade Treppe | `stair1` | `opCut`: Treppenöffnung vom Antritt her verkürzen; die Kopfhöhe wird geprüft |
| L-Treppe mit Podest | `stairL` | `lw` Laufbreite, `dir` l/r |
| U-Treppe mit Podest | `stair` | `ld` Podesttiefe, `dir` l/r; Bestand aus dem Yarl-Plan unverändert übernommen |
| Spindeltreppe (Beton, Mittelsäule) | `stairS` | Durchmesser = `w` = `h`, `ang` Drehwinkel (Standard 375°), `pa` Austrittspodest (Standard 60°), `rc` Säulenradius |

Weitere Felder:
- `base`: Unterbau, `solid` (massiv), `slab` (Betonplatte), `string` (Wangen) oder `cant` (freitragend).
- `mat`: Material, `concrete`, `tile`, `wood` oder `steel`.
- `rail`: Geländer am Lauf.
- `ort`: Geländer an der Treppenöffnung im OG.

Bestehende Treppen ohne diese Felder behalten ihr bisheriges Aussehen: massiv und ohne zusätzliches Geländer.

## Berechnung

- **Steigungen:** aus der Höhe Fertigboden EG bis Fertigboden OG (Einstellung «Geschosshöhe»). Anzahl = aufgerundet (Höhe / 17.5 cm).
- **Auftritt:** auf der Lauflinie gemessen. Bei der Spindeltreppe liegt die Lauflinie in der Mitte zwischen Säule und Aussenkante.
- **Kleinste Kopfhöhe:**
  - Geprüft wird entlang des gesamten Laufwegs, je Stufe an mehreren Punkten.
  - Hindernisse sind die OG-Decke ausserhalb aller Öffnungen (Deckenstärke 15 cm) und eigene darüberliegende Stufen (Spindel über 360°).
  - Der Planer nennt die betroffene Stufe und die Variante.
- **Austritt:** 30 cm hinter der letzten Stufe muss in jeder OG-Variante begehbarer Boden liegen. Das heisst: in einem Raum, nicht in einer Öffnung, nicht in einer Wand.
- **Antritt:** davor muss im EG freie Zugangsfläche liegen.

## Prüfprofil UDA Sri Lanka (interne Treppe zu einem Obergeschoss)

| Kriterium | Grenzwert |
|---|---|
| Lichte Höhe | ≥ 2.10 m |
| Laufbreite | ≥ 75 cm |
| Steigung | ≤ 17.5 cm |
| Auftritt | ≥ 25 cm |

Quelle (ab V5.1.1): Sri Lanka Urban Development Authority, Gazette Extraordinary 2235/54 vom 08.07.2021, Regulation 68, Schedule 8, Kategorie 1 «Internal stairs serving only one upper floor»: 750 mm / 2.1 m / 175 mm / 250 mm. https://www.uda.gov.lk/attachments/act/2235-54_E.pdf#page=123

Zur Seitenangabe: Der Auftrag nennt S. 123A. Im maschinell gelesenen PDF-Text steht die Zeile auf einer Seite mit der Bezeichnung 124A. Die vier Werte stimmen mit dem Auftrag überein. Die Anwendbarkeit für das Projekt in Chavakachcheri North muss lokal bestätigt werden (Architekt bzw. Behörde).

Status der lichten Höhe:
- ✓ nur, wenn «Unterzüge im Bereich der Treppe geklärt» angekreuzt ist;
- sonst ⚠ «vorbehaltlich Unterzüge»;
- ✗ bei Unterschreitung.

Berücksichtigt werden die OG-Decke ausserhalb der Öffnungen (Annahme 15 cm) und darüberliegende Läufe (Annahme 12 cm unter Stufe + Steigung). Unterzüge, abgehängte Decken und Leuchten sind nicht modelliert.

Separat davon zeigt der Planer eine **Komfortprüfung** an: Schrittmass 2 × Steigung + Auftritt = 59–65 cm. Sie ist keine Vorschrift.

**Geometrische Konflikte** (eigener Abschnitt):
- Wand- und Stützenüberschneidungen werden flächig gerechnet. Gemeldet wird auch eine Teilüberschneidung, wenn der Mittelpunkt der Stütze ausserhalb der Treppe liegt, mit Tiefe in cm.
- Bei Türen zählt der tatsächliche Schwenkbereich, also Anschlagseite und Flügelseite.
- Gleiche Meldungen in allen OG-Varianten werden zusammengefasst.

## Luftraum

- **Geländer:** werden automatisch an freien Kanten gesetzt, nicht aber in diesen Fällen:
  - entlang einer Wand oder einer gezeichneten Brüstung;
  - zu einer Treppenöffnung oder zu einem anderen Luftraum;
  - im Bereich eines Treppenaustritts;
  - wo ausserhalb kein Boden ist.
- **Geländer einstellen:** Je Kante lassen sich Modus (auto / immer / kein), Typ und Höhe einstellen. Der Standard für neue Galerien ist Glas mit Holzhandlauf, 1.00 m. Auch mit «immer» entsteht kein Geländer quer durch den Durchgang zur Treppe.
- **Flächen (ab V5.1.1 geometrisch exakt):**
  - Die Öffnungen werden zu disjunkten konvexen Teilen vereinigt. Jeder Teil wird mit dem Raumpolygon geschnitten, auch bei konkaven Räumen und schrägen Kanten. Gerundet wird erst bei der Anzeige.
  - OG-Räume werden netto gerechnet, also ohne Treppenöffnung und Luftraum.
  - Die «entfallende OG-Bodenfläche» ist nur der Teil der Lufträume, der nicht schon Treppenöffnung ist. Eine Galerie ganz in der Treppenöffnung ergibt 0 m².
- **EG-Volumen:**
  - Nur der Teil des EG-Raums direkt unter dem Luftraum ausserhalb der Treppenöffnung erhält die zusätzliche Höhe (Geschosshöhe OG). Das ist der Zuwachs gegenüber «ohne Luftraum».
  - Das Volumen zählt einmal zum EG-Raum und damit zu dessen Kühlzone.
  - Den Treppenraum selbst rechnet der Planer wie bisher nicht zusätzlich.
- **Leuchten und Ventilatoren im EG unter einer Öffnung:** Ihre Montagehöhe richtet sich nach der Decke der aktiven OG-Variante. Die Pendellänge ist einstellbar (`hang`). Beim Variantenwechsel passt sich die Höhe an.
- **Plan:**
  - Im OG erscheint der Luftraum mit Diagonalkreuz.
  - Im EG erscheint er als gestrichelte Markierung «Luftraum darüber». Sie ist für Maus und Touch durchlässig, Möbel, Leuchten und Ventilatoren darunter bleiben direkt anwählbar.
- **3D:** Die Öffnung ist in allen Ansichten offen, von oben und von unten, mit Deckenrand und Geländern.
