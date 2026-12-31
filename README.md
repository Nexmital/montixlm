# Heureka feed pro montivive.cz

Každý den pětkrát načte veřejná data obchodu, vytvoří `docs/heureka.xml` a zveřejní ho přes GitHub Pages.
Bez klíčů a bez nákupních cen: vše v tomto repozitáři je veřejné.

- `config.mjs`: vyloučené štítky, doprava, dny do odeslání podle značky, kategorie Heureky
- `feed.mjs`: převod produktů na položky a kontrola podle https://heureka.github.io/xml-feed-specs
- `build.mjs`: stažení dat a zápis (`node build.mjs`)
- `node --test`: testy

Když je v datech chyba nebo položky náhle klesnou o třetinu, feed se nepřepíše a zůstane poslední funkční.
Po záměrném velkém úbytku: `FORCE=1 node build.mjs`.
