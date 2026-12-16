# DPMA_IRIS – prototyp linek 6 a 7

## Spuštění
Spusť přes lokální HTTP server (např. VS Code Live Server) nebo GitHub Pages.

## Mapový podklad
- `assets/map.webp` je složený z uživatelem dodaných map: barevné trasy z `Mapa_IRIS 6,7.webp` a názvy/červené body zastávek z `Mapa_IRIS_zastavky(1).webp`.
- `assets/routes-reference.webp` a `assets/stops-reference.webp` uchovávají původní dodané podklady.
- Klikací zastávky jsou umístěny podle středů červených bodů z mapy 2048 × 1245 px.

## Data
- `data/lines.json` – trasy, barvy a jízdní doby
- `data/stops.json` – názvy, obsluhující linky a polohy zastávek
- `data/timetables.json` – pracovní dny a víkendy
- `data/vehicle_blocks.json` – přidělení spojů vozidlům

## Omezení prototypu
Poloha vozidel zatím není vykreslována jako živá animace. Oběhy je třeba před ostrým použitím ověřit úplnou simulací všech návazností, zejména při změnách intervalů.
