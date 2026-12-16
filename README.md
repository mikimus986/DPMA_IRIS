# DPMA_IRIS – opravený balíček

## Důležité: jak nahrát na GitHub Pages
1. Rozbal ZIP.
2. Otevři repozitář `DPMA_IRIS` na GitHubu.
3. Nahraj **obsah složky** z rozbaleného ZIP přímo do kořenové složky repozitáře.
4. Zachovej složky `assets/` a `data/` včetně všech souborů.
5. Pokud GitHub nabídne nahrazení existujících souborů, potvrď ho.
6. Počkej na dokončení GitHub Pages a stránku obnov.

V kořeni repozitáře musí být `index.html`, `style.css`, `script.js` a vedle nich složky `assets/` a `data/`. Nenahrávej pouze samotný `index.html` – bez JSON souborů se zobrazí chyba `Unexpected token '<'` a bez mapového obrázku rozbitý obrázek.

## Obsah
- `assets/map.webp` – spojená mapa s trasami 6 a 7 a názvy zastávek.
- `assets/routes-reference.webp` a `assets/stops-reference.webp` – původní mapové podklady.
- `data/lines.json`, `stops.json`, `timetables.json`, `vehicle_blocks.json` – datové soubory.
- `index.html`, `style.css`, `script.js` – webová aplikace.

Všechny JSON soubory byly před zabalením ověřeny jako syntakticky platné.
