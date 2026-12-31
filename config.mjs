// Vše, co se u feedu mění ručně. Žádné nákupní ceny ani klíče sem nepatří: repozitář je veřejný.
export const SHOP = 'https://montivive.cz';
export const EXCLUDE_TAGS = ['no-ads'];
export const SHIPPING = { id: 'DPD', price: 149, freeFrom: 2999 };

// Heureka chce v DELIVERY_DATE dny od zaplacení do ODESLÁNÍ, ne do doručení
// (https://sluzby.heureka.cz/napoveda/xml-feed/). Zde pracovní dny, horní hranice podle dodavatele.
export const DISPATCH_WORKDAYS = {
  default: 5,
  'MeowBaby': 28, 'bees&blooms': 28,
  'Plush Nest': 14,
  'Tipi.tu': 10, 'OakHill': 10, 'One Little Pine': 10, 'moi mili': 10,
};

export const BRANDS = { 'IGLU': 'IGLU Soft Play', 'IGLU Soft': 'IGLU Soft Play' };

// Názvy kategorií přesně podle https://www.heureka.cz/direct/xml-export/shops/heureka-sekce.xml
// (včetně dvojitých mezer, které tam Heureka má).
const N = 'Bydlení a doplňky | Nábytek | ', D = N + 'Dětský nábytek | ', P = 'Bydlení a doplňky | Bytové doplňky | ';
const Z = 'Hračky | Hračky na zahradu | ', H = Z + 'Dětská hřiště a prolézačky | ', V = 'Dětské zboží | Vybavení dětského pokoje  | ';
export const C = {
  climb: H + 'Prolézačky', slide: H + 'Skluzavky', tunnel: H + 'Dětské tunely', playAcc: H + 'Doplňky pro dětská hřiště',
  swing: Z + 'Dětské houpačky a houpadla', ride: Z + 'Dětská vozítka a příslušenství | Dětská odrážedla', rideAcc: Z + 'Dětská vozítka a příslušenství | Příslušenství pro vozítka',
  pit: P + 'Doplňky do dětského pokoje | Hraní a tvoření | Suché bazény', tipi: P + 'Doplňky do dětského pokoje | Hraní a tvoření | Dětská teepee',
  box: P + 'Doplňky do dětského pokoje | Dětské úložné prostory | Boxy a koše na hračky', rack: P + 'Věšáky a stojany na oblečení | Stojany na oblečení',
  sofa: D + 'Dětská křesla a pohovky', chair: D + 'Dětské židle a stoličky | Dětské židličky', tower: D + 'Dětské židle a stoličky | Učicí věže',
  table: D + 'Dětské stoly | Dětské stolečky', tableSet: D + 'Dětské stolečky s židličkami', canopy: D + 'Nebesa nad postýlku', bed: D + 'Dětské postele a postýlky | Dětské postýlky',
  bag: N + 'Křesla a sezení | Sedací vaky a pytle', pouf: N + 'Křesla a sezení | Taburety', cushion: 'Bydlení a doplňky | Bytový textil | Lůžkoviny a textil do ložnice | Dekorační polštáře',
  books: N + 'Skříně a komody | Knihovny', wardrobe: N + 'Skříně a komody | Šatní skříně', shelf: N + 'Úložné prostory | Regály a poličky',
  sink: 'Bydlení a doplňky | Sanita a vybavení koupelen | Umyvadla a příslušenství | Umyvadla',
  mat: V + 'Hrací deky, podložky a hrazdičky | Hrací podložky', puzzle: V + 'Pěnové puzzle', blanket: V + 'Dětské deky', lounger: V + 'Lehátka pro miminka',
  momBag: 'Dětské zboží | Cestování s dětmi  | Dětské kočárky a příslušenství | Tašky na kočárek',
  baby: 'Hračky | Pro nejmenší', wood: 'Hračky | Dřevěné hračky', kitchen: 'Hračky | Hry na profese a napodobování  | Dětské kuchyňky a příslušenství  | Dětské kuchyňky',
  sense: 'Hračky | Motorické a didaktické hračky | Montessori smyslové pomůcky', board: 'Kancelář a papírnictví | Kancelářské potřeby | Vizuální komunikace | Tabule',
  balance: 'Sport a outdoor | Sporty | Fitness | Cvičební pomůcky | Balanční podložky',
};

// typ produktu v Shopify -> [[vzor v názvu, kategorie], ...], poslední položka platí pro zbytek.
export const CATEGORY_RULES = {
  'Pěnové hrací sestavy': [[/tunel/i, C.tunnel], C.climb],
  'Piklerovy trojúhelníky a prolézačky': [[/^rampa/i, C.slide], C.climb],
  'Skluzavky': [C.slide],
  'Suché bazénky a míčky': [C.pit],
  'Týpí a stany': [C.tipi],
  'Houpačky a houpadla': [C.swing],
  'Odrážedla a jezdítka': [[/doplněk|tříkolka/i, C.rideAcc], C.ride],
  'Balanční hračky': [[/kladin/i, C.playAcc], C.balance],
  'Učicí věže a schůdky': [[/stolička/i, C.chair], C.tower],
  'Dětské sedačky a pufy': [[/sedací vak/i, C.bag], [/puf|taburet|lavička/i, C.pouf], [/polštář/i, C.cushion], C.sofa],
  'Stoly a židle': [[/ set| a židl/i, C.tableSet], [/stůl|stol/i, C.table], C.chair],
  'Regály a knihovny': [[/knihovn|police na knihy/i, C.books], C.shelf],
  'Úložný nábytek a šatníky': [[/koš/i, C.box], [/skříň|šatník/i, C.wardrobe], C.rack],
  'Dětská umyvadla': [C.sink],
  'Dětské postele a postýlky': [C.bed],
  'Hrací podložky': [[/puzzle/i, C.puzzle], [/monboxy/i, C.sofa], C.mat],
  'Kojenecký textil': [[/hnízdo/i, C.lounger], C.blanket],
  'Textil a dekorace': [[/nebesa/i, C.canopy], C.cushion],
  'Tašky pro maminky': [C.momBag],
  'Kreslení a učení': [[/stolek/i, C.table], [/světeln/i, C.sense], C.board],
  'Dřevěné hračky': [[/hrazdička/i, C.baby], [/domeček/i, C.climb], [/stanice|kuchyň/i, C.kitchen], C.wood],
};
