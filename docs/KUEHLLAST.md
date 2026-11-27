# Kühllast – Methode, Standortdaten, Annahmen (ab V4.8)

## Standort und Auslegungsdaten (offline in der HTML-Datei hinterlegt)
- Standort: Chavakachcheri North, Jaffna, Sri Lanka, 9.673839 N / 80.170908 O, Zeitzone Asia/Colombo (UTC+5:30).
- Quelle Klima: Klimanormwerte Jaffna 1991–2020 (NOAA; Department of Meteorology Sri Lanka): wärmster Monat April,
  mittleres Tagesmaximum 33.8 °C, mittleres Tagesminimum 26.2 °C, Rekord 38.7 °C.
- Auslegung: aussen 35.0 °C trocken (Monatsmittel April + 1.2 K), Tagesschwankung 7.6 K, Taupunkt 25.5 °C,
  Auslegungstag 15. April. Ein ASHRAE-Datensatz für die Station Jaffna war offline nicht verfügbar; die Werte sind
  aus den Normwerten abgeleitet und als Annahme gekennzeichnet.
- Innen (Hausstandard, je Raum änderbar): 25 °C, 55 % rF.

## Rechenweg (stündlich 0–23 Uhr, Spitzenwert in den Nutzungsstunden)
1. Aussentemperatur: Tagesgang nach ASHRAE Handbook Fundamentals 2009, Kap. 14, Tab. 6.
2. Sonne: Sonnenstand aus dem Sonnenverlauf des Planers; Klarhimmelmodell E_DN = CN·A·exp(−B/sin h) mit
   A = 1136 W/m², B = 0.180, C = 0.097 (April, ASHRAE 1997 Kap. 29), CN = 0.95; Bodenreflexion 0.2.
3. Verschattung: je Stunde Strahltest von Prüfpunkten an Fenster und Wand Richtung Sonne gegen das 3D-Modell
   (Dächer, Vordächer, Wände, Stützen der gewählten OG-Variante).
4. Wände: Sonnenlufttemperatur T_sa = T_a + α·I/h_o (h_o = 17 W/m²K), α aus der Wandfarbe (0.3–0.9),
   U = 2.4 / 1.0 / 0.5 W/m²K (ungedämmt / leicht / gut), Zeitverzug 6 h, Dämpfung 0.35.
5. Dach: Betondecke U = 3.0 / 1.1 / 0.45, α = 0.7, Verzug 5/6/7 h, Dämpfung 0.45/0.30/0.20;
   Ziegeldach mit Decke U = 2.0 / 0.9 / 0.4 (Dachraum belüftet: 60 % der Übertemperatur);
   Blechdach mit Decke U = 2.6 / 1.0 / 0.45. Abstrahlung −3.9 K. EG-Räume unter einem OG-Raum: kein Dach.
6. Fenster: Glasanteil 80 %, U und g je Verglasung (Einfachglas 5.8/0.82, Sonnenschutzglas 5.8/0.55,
   Isolierglas Low-E 2.8/0.40), Sonneneintrag 65 % sofort, 35 % um 2 h verzögert; Vorhänge innen ×0.75.
7. Personen 75 W fühlbar + 55 W latent, Geräte-Grundlast W/m², erfasste Verbraucher im Raum, Licht abends.
8. Luftwechsel: fühlbar 0.335·n·V·ΔT, latent 816.7·n·V·Δx (feuchte Aussenluft).
9. Nicht angesetzt: Innenwände zu Nachbarräumen, Boden auf Erdreich.
10. Gerätegrösse: Spitzenlast + 10 % Reserve, nächste Klasse 9 000 / 12 000 / 18 000 / 24 000 / 30 000 BTU/h.

## Offene Angaben und Spannen
- Unbekannte Dachdämmung: Mittelwert mit «leicht gedämmt», Spanne ungedämmt bis gut gedämmt.
- Unbekannte Verglasung: Mittelwert Einfachglas, Spanne Isolierglas bis Einfachglas.
- Geschätzte Nordrichtung: Spanne ±30°. Ändert eine Spanne die Geräteklasse, nennt der Planer die konkrete Rückfrage.

## Angebotsvergleich
- passt: Nennleistung ≥ 95 % des Bedarfs (obere Spanne) und ≤ 160 %.
- Leistung voraussichtlich zu gering: Maximalleistung < 95 % des unteren Bedarfs bzw. Nennleistung < 95 % des Bedarfs.
- deutlich überdimensioniert: Nennleistung > 160 % des Bedarfs.
- Produktangaben fehlen: Kühlleistung oder elektrische Aufnahmeleistung fehlt.
- Kühlleistung (kW, BTU/h) und elektrische Aufnahme (W) bleiben getrennt; nur die Aufnahme zählt für Solar/Batterie.
- Mehrere Innengeräte einer Kühlzone: Bedarf einmal, Leistungen addiert.
