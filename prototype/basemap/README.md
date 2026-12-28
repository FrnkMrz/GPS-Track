# Grundkarte OpenFireMap

Übernommen aus [OpenFireMapV2](https://github.com/FrnkMrz/OpenFireMapV2), Stand 5f2a3ec, [MIT-Lizenz](LICENSE).

| Datei | Herkunft | Änderung |
| --- | --- | --- |
| basemap-style.js | src/js | Höhendaten entfernt, keine Geländeschummerung. Eigene Anpassung für [#4](https://github.com/FrnkMrz/MissingMile/issues/4) (A02/A23) nach Vergleich mit OpenFireMapV2 (ac6ce880). In der Ebene `roads` zählt `kind_detail=living_street` auch bei `kind=other` zu den Wohnstraßen. |
| basemap-icons.js | src/js | Auswahl der Symbole, die gezeichnet werden |
| basemap-source.js, range-source.js | src/js | keine |
| ../fonts | public/ortsplan-fonts | keine, [Noto Sans mit eigener Lizenz](../fonts/README.txt) |
| ways.mjs | neu | Wege nach Zustand aus den [Extensions](../../docs/entwicklung.md#extensions-zusatzdaten-zur-grundkarte), `basemap/ways.json` und der dort genannten Datei (A23). Gebaut von `update-ways.sh` im Pipeline-Projekt |
| qr.js | neu | QR-Code für das A4-Blatt (A21) mit [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4, [MIT-Lizenz](LICENSE-qrcode-generator.txt). Verglichen mit `src/js/ortsplan/qr.js` aus OpenFireMapV2: `uqr` dort kann Adresse und Ziffern nicht getrennt packen, der Code würde größer. Nichts übernommen |
| index.js, leaflet.cjs | neu | Anbindung an Leaflet, Lesen der Wege für das Einrasten, Wald und Wiesen fast neutral, ohne Hausnummern, Einbahnpfeile und Einrichtungen außer Bahnhöfen und Kirchen, Pfade und Feldwege breiter und dunkler, über dem Luftbild mit hellem Rand und durchscheinenden Flächen |

Die Kartendaten kommen zur Laufzeit von pipeline.openfiremap.org. Die Freigabe (CORS) dort muss die Adresse der Seite enthalten, sonst erscheint die OSM-Standardkarte. Beim Aktualisieren den Stand oben anpassen.
