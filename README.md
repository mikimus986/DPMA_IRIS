# DPMA_IRIS

Samostatná webová aplikace pro zobrazování odjezdů DPMA. Funguje jako statický web – lze ji publikovat například přes GitHub Pages.

## Spuštění
Otevři `index.html` v prohlížeči. Pro vývoj je vhodné použít lokální server (např. VS Code Live Server).

## Jak fungují data
Veškerá demonstrační data jsou v `data.js`:
- `stops` – seznam zastávek,
- `vehicles` – typy vozidel,
- `lines` – linky a jejich směry,
- `directions[].stops` – pořadí zastávek a minutové jízdní doby od začátku směru,
- `directions[].calendars` – intervaly pro pracovní dny, soboty a neděle.

## Automatické generování
Každé časové období má `from`, `to` a `interval`. Aplikace z něj vygeneruje jednotlivé odjezdy. Odjezd v mezilehlé zastávce se vypočítá přičtením jízdní doby od začátku směru.

## Důležité
Data linek 22 a 74 jsou pouze demonstrační příklad. Nejde o potvrzené skutečné jízdní řády. V této první verzi se svátky řadí podle nedělního kalendáře; samostatný kalendář svátků a administrace budou další rozšíření.


## Administrace
Otevři `admin.html`. Můžeš přidávat a mazat zastávky, typy vozidel a linky, přidávat směry včetně tras a intervalů pro pracovní dny/soboty/neděle. Změny se ukládají do localStorage prohlížeče a veřejná stránka je načítá. Pomocí tlačítek lze data exportovat/importovat jako JSON.
