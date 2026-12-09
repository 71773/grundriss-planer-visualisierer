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

Herkunft: Die Werte stammen aus der Vorgabe des Bauherrn und beziehen sich auf die UDA Planning & Building Regulations. Sie wurden für diese Version nicht gegen den Originaltext geprüft. Die Anwendbarkeit für das konkrete Projekt in Chavakachcheri muss lokal bestätigt werden (Architekt bzw. Behörde).

Separat davon zeigt der Planer eine **Komfortprüfung** an: Schrittmass 2 × Steigung + Auftritt = 59–65 cm.

## Luftraum

- **Geländer:** werden automatisch an freien Kanten gesetzt, nicht aber in diesen Fällen:
  - entlang einer Wand oder einer gezeichneten Brüstung;
  - zu einer Treppenöffnung oder zu einem anderen Luftraum;
  - im Bereich eines Treppenaustritts;
  - wo ausserhalb kein Boden ist.
- **Geländer einstellen:** Je Kante lassen sich Modus (auto / immer / kein), Typ und Höhe einstellen. Der Standard für neue Galerien ist Glas mit Holzhandlauf, 1.00 m. Auch mit «immer» entsteht kein Geländer quer durch den Durchgang zur Treppe.
- **Flächen:** OG-Räume werden netto gerechnet, also ohne Treppenöffnung und Luftraum. Die Überschneidung wird nur einmal abgezogen. Zusätzlich ausgewiesen wird die entfallende OG-Bodenfläche, die auf Lufträume entfällt.
- **EG-Volumen:**
  - Nur der Teil des EG-Raums direkt unter dem Luftraum erhält die zusätzliche Höhe (Geschosshöhe OG).
  - Das Volumen zählt einmal zum EG-Raum und damit zu dessen Kühlzone.
  - Den Treppenraum selbst rechnet der Planer wie bisher nicht zusätzlich.
- **Leuchten und Ventilatoren im EG unter einer Öffnung:** Ihre Montagehöhe richtet sich nach der Decke der aktiven OG-Variante. Die Pendellänge ist einstellbar (`hang`). Beim Variantenwechsel passt sich die Höhe an.
- **Plan:**
  - Im OG erscheint der Luftraum mit Diagonalkreuz.
  - Im EG erscheint er als gestrichelte Markierung «Luftraum darüber». Sie ist für Maus und Touch durchlässig, Möbel, Leuchten und Ventilatoren darunter bleiben direkt anwählbar.
- **3D:** Die Öffnung ist in allen Ansichten offen, von oben und von unten, mit Deckenrand und Geländern.
