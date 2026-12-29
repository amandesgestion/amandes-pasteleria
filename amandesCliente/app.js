const SUPABASE_URL = "https://pchpyzlignaidvlcvvpk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_41CWzPnVzhmP9_e_1VvAyg_t6cckxoy";

const AMANDES_WHATSAPP_NUMBER = "221 3606564";
const AMANDES_PHONE_DISPLAY = "221 3606564";
const AMANDES_ALIAS = "AMANDES.PASTELERIA";
const CAKE_QUOTE_WHATSAPP_TEXT = "Hola que tal, me gustaria saber la cotizacion de esta torta con esta tematica:";
const THEME_WHATSAPP_TEXT = "Hola que tal, te envio la tematica para mi pedido";
const RECEIPT_WHATSAPP_TEXT = "Hola que tal, te envio el comprobante de pago de mi pedido";
const LOCAL_INBOX_KEY = "amandes_orders_inbox_local";
let SHOT_UNIT_PRICE = 3000;

const SEVEN_DAY_CATEGORIES = new Set([
  "tortas",
  "candybar",
  "cookies_muffins"
]);

const SEVEN_DAY_PRODUCT_IDS = new Set([
  "shot_unidad",
  "bocaditos_24"
]);

let sbClient = null;
try {
  if (window.supabase && typeof window.supabase.createClient === "function") {
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }
} catch (_e) {
  sbClient = null;
}

function formatARS(num) {
  return "$" + Math.round(Number(num) || 0).toLocaleString("es-AR");
}

function waUrl(text) {
  const digits = String(AMANDES_WHATSAPP_NUMBER).replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

const SKETCHES = {
  torta: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><path d="M5 19v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/><path d="M5 15c2.5 1.5 4.5-1.5 7 0s4.5-1.5 7 0"/><line x1="12" y1="11" x2="12" y2="7"/><circle cx="12" cy="5.5" r="1"/></svg>`,
  tarta: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h18l-2 5H5l-2-5z"/><path d="M4 14c1.5-2.5 3.5-2.5 5 0 1.5-2.5 3.5-2.5 5 0 1.5-2.5 3.5-2.5 5 0"/></svg>`,
  budin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18h16"/><path d="M6 18l1-7a5 5 0 0 1 10 0l1 7"/><path d="M8.5 11.5c1.5 1.5 3-1 4.5.5s2.5-1 3.5 0"/></svg>`,
  candy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="5"/><line x1="12" y1="15" x2="12" y2="21"/><path d="M9.5 9.5c1-1.2 4-1.2 5 0"/></svg>`,
  bocadito: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="7" rx="2"/><path d="M6 11c1.5-3 10.5-3 12 0"/></svg>`,
  alfajor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="9" rx="7" ry="3"/><path d="M5 9v3c0 1.6 3.1 3 7 3s7-1.4 7-3V9"/><path d="M5 12v3c0 1.6 3.1 3 7 3s7-1.4 7-3v-3"/></svg>`,
  cookie: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="9.5" cy="9.5" r="0.8"/><circle cx="14.5" cy="10" r="0.8"/><circle cx="11" cy="14.5" r="0.8"/><circle cx="14.5" cy="14" r="0.8"/></svg>`,
  muffin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13h12l-1.5 7h-9L6 13z"/><path d="M5 13a7 7 0 0 1 14 0"/></svg>`,
  shot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5h10l-1.3 14H8.3L7 5z"/><line x1="7.5" y1="10" x2="16.5" y2="10"/><line x1="8" y1="14.5" x2="16" y2="14.5"/></svg>`
};

const SECTIONS = [
  { id: "tortas", title: "Tortas", icon: SKETCHES.torta, desc: "Elegí medida y rellenos, Budín Hamburgués, Rogel o Cheesecake. Podés pedir decorado básico liso o decoración a cotizar con la emprendedora." },
  { id: "tartas", title: "Tartas", icon: SKETCHES.tarta, desc: "Tartas artesanales con base crocante y relleno a elección (número 22)." },
  { id: "budines", title: "Budines", icon: SKETCHES.budin, desc: "Budines caseros disponibles en formato redondo o lingote (número 22)." },
  { id: "candybar", title: "Candy Bar", icon: SKETCHES.candy, desc: "Trufas, paletas de trufa, popcakes y Oreos bañadas. Podés indicar la temática/ decoración en aclaraciones o por nuestro whatsapp." },
  { id: "alfajores_bocaditos_shots", title: "Alfajores, Bocaditos y Shots", icon: SKETCHES.alfajor, desc: "Alfajores de maicena, chocolate y vainilla, bandejas de 24 bocaditos y shots por unidad ($3.000 c/u)." },
  { id: "cookies_muffins", title: "Cookies y Muffins", icon: SKETCHES.cookie, desc: "Cookies x12 de vainilla o chocolate y muffins/cupcakes por unidad. Podés indicar la temática/ decoración en aclaraciones o por nuestro whatsapp." }
];

const TORTA_FILLINGS = [
  "Dulce de leche",
  "Ganache de chocolate blanco",
  "Ganache de chocolate negro",
  "Crema Bariloche",
  "Crema Bon o Bon",
  "Dulce de leche con chips",
  "Dulce de leche con almendras",
  "Dulce de leche con nueces",
  "Dulce de leche con merenguitos secos",
  "Dulce de leche con Oreos",
  "Dulce de leche con Rocklets",
  "Dulce de leche con brownie"
];

const BOCADITO_TASTES_INFO = [
  { name: "Lemon pie", desc: "Base crocante con crema suave de limón y merengue." },
  { name: "Oreo", desc: "Base crocante con dulce de leche, galletitas Oreo y crema." },
  { name: "Chocotorta", desc: "Base crocante con queso crema, dulce de leche y chocolinas." },
  { name: "Bon o bon", desc: "Base crocante con dulce de leche, pasta Bon o Bon y ganache de chocolate." },
  { name: "Banatofi", desc: "Base crocante de chocolate con dulce de leche, banana, chips de chocolate y crema." },
  { name: "Cata", desc: "Base crocante de chocolate con dulce de leche, pizca de sal marina, queso crema, chocolinas y ganache de chocolate." },
  { name: "Franui", desc: "Base crocante con dulce de leche, ganache blanco, ganache negro y Franui." },
  { name: "Coco", desc: "Base crocante con dulce de leche y cubierta horneada de coco." },
  { name: "Tofi", desc: "Base crocante con dulce de leche y ganache de chocolate." },
  { name: "Frutal", desc: "Base crocante con dulce de leche, crema y frutas." },
  { name: "Brownie chocolate", desc: "Bocadito húmedo de brownie de chocolate con dulce de leche y merengue." },
  { name: "Lemonie", desc: "Bocadito húmedo y cítrico con sabor a limón." }
];

const SHOTS_TASTES_INFO = [
  { name: "Cheesecake", desc: "Base crocante, crema suave de queso y salsa de frutos rojos." },
  { name: "Oreo", desc: "Galletitas Oreo trituradas, dulce de leche y crema suave." },
  { name: "Chocotorta", desc: "Capas con queso crema, dulce de leche y chocolinas." },
  { name: "Bon o Bon", desc: "Base crocante con dulce de leche, pasta Bon o Bon y ganache de chocolate." },
  { name: "Lemon Pie", desc: "Base crocante, crema de limón y copete de merengue italiano." },
  { name: "Banatofi", desc: "Base crocante con dulce de leche, banana, crema y chips de chocolate." },
  { name: "Cata", desc: "Base crocante, dulce de leche con sal marina, queso crema, chocolinas y ganache de chocolate." },
  { name: "Frutilla", desc: "Base crocante con dulce de leche, crema y frutillas." },
  { name: "Durazno", desc: "Base crocante con dulce de leche, crema y duraznos." }
];

const PRODUCTS = [
  /* 1. TORTAS (incluye Cheesecake en Tortas) */
  { id: "torta_16_2r", category: "tortas", icon: SKETCHES.torta, name: "Torta N° 16 · 2 rellenos", price: 63000, priceLabel: "$63.000", shortDesc: "Rinde 14/15 porciones · Bizcochuelo de vainilla o chocolate con 2 rellenos.", detail: "Bizcochuelo de vainilla o chocolate con 2 rellenos a elección.", type: "torta_deco_box", fillingsCount: 2, sizeCode: "16", adminProductId: "torta_vai_16" },
  { id: "torta_16_3r", category: "tortas", icon: SKETCHES.torta, name: "Torta N° 16 · 3 rellenos", price: 70000, priceLabel: "$70.000", shortDesc: "Rinde 14/15 porciones · Bizcochuelo de vainilla o chocolate con 3 rellenos.", detail: "Bizcochuelo de vainilla o chocolate con 3 rellenos a elección.", type: "torta_deco_box", fillingsCount: 3, sizeCode: "16", adminProductId: "torta_vai_16" },
  { id: "torta_20_2r", category: "tortas", icon: SKETCHES.torta, name: "Torta N° 20 · 2 rellenos", price: 78000, priceLabel: "$78.000", shortDesc: "Rinde 20/21 porciones · Bizcochuelo de vainilla o chocolate con 2 rellenos.", detail: "Bizcochuelo de vainilla o chocolate con 2 rellenos a elección.", type: "torta_deco_box", fillingsCount: 2, sizeCode: "20", adminProductId: "torta_vai_20" },
  { id: "torta_20_3r", category: "tortas", icon: SKETCHES.torta, name: "Torta N° 20 · 3 rellenos", price: 85000, priceLabel: "$85.000", shortDesc: "Rinde 20/21 porciones · Bizcochuelo de vainilla o chocolate con 3 rellenos.", detail: "Bizcochuelo de vainilla o chocolate con 3 rellenos a elección.", type: "torta_deco_box", fillingsCount: 3, sizeCode: "20", adminProductId: "torta_vai_20" },
  { id: "torta_24_2r", category: "tortas", icon: SKETCHES.torta, name: "Torta N° 24 · 2 rellenos", price: 95000, priceLabel: "$95.000", shortDesc: "Rinde 40/45 porciones · Bizcochuelo de vainilla o chocolate con 2 rellenos.", detail: "Bizcochuelo de vainilla o chocolate con 2 rellenos a elección.", type: "torta_deco_box", fillingsCount: 2, sizeCode: "24", adminProductId: "torta_vai_24" },
  { id: "torta_24_3r", category: "tortas", icon: SKETCHES.torta, name: "Torta N° 24 · 3 rellenos", price: 110000, priceLabel: "$110.000", shortDesc: "Rinde 55/60 porciones · Bizcochuelo de vainilla o chocolate con 3 rellenos.", detail: "Bizcochuelo de vainilla o chocolate con 3 rellenos a elección.", type: "torta_deco_box", fillingsCount: 3, sizeCode: "24", adminProductId: "torta_vai_24" },
  { id: "torta_hamburg_16", category: "tortas", icon: SKETCHES.torta, name: "Budín Hamburgués N° 16 (Sin relleno)", price: 68000, priceLabel: "$68.000", shortDesc: "Rinde 20 porciones · Masa húmeda con chocolate semiamargo, nueces y un toque de oporto.", detail: "Torta budín hamburgués húmeda con chocolate semiamargo, nueces y un toque de oporto. No lleva relleno.", type: "torta_deco_simple", adminProductId: "torta_hamburg_16" },
  { id: "torta_hamburg_20", category: "tortas", icon: SKETCHES.torta, name: "Budín Hamburgués N° 20 (Sin relleno)", price: 83000, priceLabel: "$83.000", shortDesc: "Rinde 25 porciones · Masa húmeda con chocolate semiamargo, nueces y un toque de oporto.", detail: "Torta budín hamburgués húmeda con chocolate semiamargo, nueces y un toque de oporto. No lleva relleno.", type: "torta_deco_simple", adminProductId: "torta_hamburg_20" },
  { id: "torta_hamburg_24", category: "tortas", icon: SKETCHES.torta, name: "Budín Hamburgués N° 24 (Sin relleno)", price: 100000, priceLabel: "$100.000", shortDesc: "Rinde 60 porciones · Masa húmeda con chocolate semiamargo, nueces y un toque de oporto.", detail: "Torta budín hamburgués húmeda con chocolate semiamargo, nueces y un toque de oporto. No lleva relleno.", type: "torta_deco_simple", adminProductId: "torta_hamburg_24" },
  { id: "rogel", category: "tortas", icon: SKETCHES.tarta, name: "Rogel", price: 55000, priceLabel: "$55.000", shortDesc: "Capas crocantes de masa intercaladas con abundante dulce de leche y merengue italiano.", detail: "Capas crocantes de masa intercaladas con abundante dulce de leche y merengue italiano.", type: "torta_deco_simple", adminProductId: "rogel" },
  { id: "cheesecake_torta", category: "tortas", icon: SKETCHES.tarta, name: "Cheesecake", price: 58000, priceLabel: "$58.000", shortDesc: "Base crocante, crema suave de queso y salsa de frutos rojos.", detail: "Base crocante, crema suave de queso y salsa de frutos rojos.", type: "torta_deco_simple", adminProductId: "cheesecake" },

  /* 2. TARTAS (sin Cheesecake) */
  { id: "pastaflora", category: "tartas", icon: SKETCHES.tarta, name: "Pastafrola", price: 30000, priceLabel: "$30.000", shortDesc: "Base crocante rellena con membrillo o batata a elección.", detail: "Base crocante rellena con dulce de membrillo o batata.", type: "choice", choiceLabel: "Elegí el dulce", choices: ["Membrillo", "Batata"], adminProductId: "pastaflora" },
  { id: "brownie", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Brownie", price: 35000, priceLabel: "$35.000", shortDesc: "Base húmeda de brownie de chocolate semiamargo, dulce de leche y merengue.", detail: "Base húmeda de chocolate semiamargo con dulce de leche, merengue y agregado opcional.", type: "choice", choiceLabel: "Agregado opcional", choices: ["Clásico", "Con Rocklets", "Con Nueces", "Con Almendras"], adminProductId: "brownie" },
  { id: "tarta_lemon_pie", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Lemon Pie", price: 35000, priceLabel: "$35.000", shortDesc: "Base crocante con crema suave de limón y merengue.", detail: "Base crocante con relleno cremoso de limón y merengue.", type: "simple", adminProductId: "tarta_lemon_pie" },
  { id: "tarta_tofi", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Tofi", price: 29000, priceLabel: "$29.000", shortDesc: "Base crocante con dulce de leche y ganache de chocolate.", detail: "Masa sablée rellena con dulce de leche y cubierta con ganache de chocolate.", type: "simple", adminProductId: "tarta_tofi" },
  { id: "tarta_frutilla", category: "tartas", icon: SKETCHES.tarta, name: "Tarta de Frutilla", price: 29000, priceLabel: "$29.000", shortDesc: "Base crocante con dulce de leche, crema y frutillas.", detail: "Masa sablée con dulce de leche, crema y frutillas.", type: "simple", adminProductId: "tarta_frutilla" },
  { id: "tarta_coco", category: "tartas", icon: SKETCHES.tarta, name: "Tarta de Coco", price: 29000, priceLabel: "$29.000", shortDesc: "Base crocante con dulce de leche y cubierta horneada de coco.", detail: "Base crocante rellena de dulce de leche y cubierta horneada de coco.", type: "simple", adminProductId: "tarta_coco" },
  { id: "tarta_durazno", category: "tartas", icon: SKETCHES.tarta, name: "Tarta de Durazno", price: 29000, priceLabel: "$29.000", shortDesc: "Base crocante con dulce de leche, crema y duraznos.", detail: "Masa sablée con dulce de leche, crema y duraznos.", type: "simple", adminProductId: "tarta_durazno" },
  { id: "tarta_mix_frutal", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Mix Frutal", price: 29000, priceLabel: "$29.000", shortDesc: "Base crocante con dulce de leche, crema y frutas variadas.", detail: "Masa sablée con dulce de leche, crema y selección de frutas variadas.", type: "simple", adminProductId: "tarta_mix_frutal" },
  { id: "tarta_merengada", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Merengada", price: 29000, priceLabel: "$29.000", shortDesc: "Base crocante con dulce de leche y copete de merengue italiano.", detail: "Masa sablée con abundante dulce de leche y merengue italiano.", type: "simple", adminProductId: "tarta_merengada" },
  { id: "tarta_oreo", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Oreo", price: 35000, priceLabel: "$35.000", shortDesc: "Base crocante con dulce de leche, galletitas Oreo y crema suave.", detail: "Base crocante con dulce de leche, galletitas Oreo y crema suave.", type: "simple", adminProductId: "tarta_oreo" },
  { id: "tarta_chocotorta", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Chocotorta", price: 35000, priceLabel: "$35.000", shortDesc: "Base crocante de chocolinas con queso crema y dulce de leche.", detail: "Lleva queso crema, dulce de leche y chocolinas.", type: "simple", adminProductId: "tarta_chocotorta" },
  { id: "tarta_bonobon", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Bon o Bon", price: 35000, priceLabel: "$35.000", shortDesc: "Base crocante con dulce de leche, pasta Bon o Bon y ganache de chocolate.", detail: "Masa sablée con dulce de leche, pasta Bon o Bon y ganache de chocolate.", type: "simple", adminProductId: "tarta_bonobon" },
  { id: "tarta_banofi", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Banofi", price: 35000, priceLabel: "$35.000", shortDesc: "Base crocante de chocolate con dulce de leche, banana, crema y chips de chocolate.", detail: "Base crocante de chocolate con dulce de leche, banana, crema suave y chips de chocolate.", type: "simple", adminProductId: "tarta_banofi" },
  { id: "tarta_cata", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Cata", price: 35000, priceLabel: "$35.000", shortDesc: "Base crocante de chocolate, dulce de leche con sal marina, queso crema, chocolinas y ganache de chocolate.", detail: "Base crocante de chocolate, dulce de leche con sal marina, queso crema, chocolinas y ganache de chocolate.", type: "simple", adminProductId: "tarta_cata" },
  { id: "tarta_franui", category: "tartas", icon: SKETCHES.tarta, name: "Tarta Franui", price: 35000, priceLabel: "$35.000", shortDesc: "Base crocante, dulce de leche, ganache blanco, ganache negro y Franui.", detail: "Masa sablée con dulce de leche, ganache blanco, ganache negro y Franui.", type: "simple", adminProductId: "tarta_franui" },

  /* 3. BUDINES */
  { id: "b_limon", category: "budines", icon: SKETCHES.budin, name: "Budín de Limón", price: 24000, priceLabel: "$24.000", shortDesc: "Budín húmedo perfumado con ralladura de limón y glaseado cítrico.", detail: "Budín artesanal esponjoso con ralladura de limón y glaseado.", type: "budin_shape", adminProductId: "b_limon" },
  { id: "b_naranja", category: "budines", icon: SKETCHES.budin, name: "Budín de Naranja", price: 24000, priceLabel: "$24.000", shortDesc: "Budín húmedo perfumado con ralladura de naranja y glaseado cítrico.", detail: "Budín artesanal esponjoso con ralladura de naranja y glaseado.", type: "budin_shape", adminProductId: "b_naranja" },
  { id: "b_vai_chips", category: "budines", icon: SKETCHES.budin, name: "Budín con Chips", price: 24000, priceLabel: "$24.000", shortDesc: "Budín de vainilla con chips de chocolate.", detail: "Budín clásico de vainilla con chips de chocolate.", type: "budin_shape", adminProductId: "b_vai_chips" },
  { id: "b_marmola", category: "budines", icon: SKETCHES.budin, name: "Budín Marmolado", price: 24000, priceLabel: "$24.000", shortDesc: "Combinación de vainilla y cacao, con baño de chocolate.", detail: "Budín marmolado de vainilla y cacao con baño de chocolate.", type: "budin_shape", adminProductId: "b_marmola" },
  { id: "b_coco", category: "budines", icon: SKETCHES.budin, name: "Budín de Coco", price: 24000, priceLabel: "$24.000", shortDesc: "Budín con dulce de leche y coco con baño de chocolate.", detail: "Budín artesanal con dulce de leche, baño de chocolate y coco rallado.", type: "budin_shape", adminProductId: "b_coco" },
  { id: "b_choco", category: "budines", icon: SKETCHES.budin, name: "Budín de Chocolate", price: 26000, priceLabel: "$26.000", shortDesc: "Budín intenso de chocolate con baño de chocolate.", detail: "Budín húmedo de chocolate terminado con baño de chocolate.", type: "budin_shape", adminProductId: "b_choco" },
  { id: "b_oreo", category: "budines", icon: SKETCHES.budin, name: "Budín Oreo", price: 26000, priceLabel: "$26.000", shortDesc: "Budín con galletitas Oreo y baño de chocolate.", detail: "Budín artesanal con galletitas Oreo y cobertura de chocolate.", type: "budin_shape", adminProductId: "b_oreo" },
  { id: "b_manzana", category: "budines", icon: SKETCHES.budin, name: "Budín de Manzana", price: 24000, priceLabel: "$24.000", shortDesc: "Budín húmedo con trozos de manzana.", detail: "Budín casero esponjoso con trozos de manzana.", type: "budin_shape", adminProductId: "b_manzana" },
  { id: "b_hamburg", category: "budines", icon: SKETCHES.budin, name: "Budín Hamburgués", price: 26000, priceLabel: "$26.000", shortDesc: "Budín húmedo con chocolate semiamargo, nueces y un toque de oporto.", detail: "Budín tradicional con chocolate semiamargo, nueces y un toque de oporto.", type: "budin_shape", adminProductId: "b_hamburg" },

  /* 4. CANDY BAR */
  { id: "cajita_trufas_15", category: "candybar", icon: SKETCHES.candy, name: "Cajita de Trufas x15", price: 9000, priceLabel: "$9.000", shortDesc: "15 trufas artesanales · Podés indicar temática o decoración en aclaraciones.", detail: "Cajita de 15 trufas artesanales.", type: "theme_note", adminProductId: "cajita_trufas_15" },
  { id: "paleta_trufa", category: "candybar", icon: SKETCHES.candy, name: "Paleta Trufa", price: 2000, priceLabel: "$2.000 c/u", shortDesc: "Paleta de trufa por unidad · Podés indicar temática o decoración en aclaraciones.", detail: "Paleta de trufa artesanal por unidad.", type: "theme_note", perUnitLabel: true, adminProductId: "paleta_trufa" },
  { id: "popcake", category: "candybar", icon: SKETCHES.candy, name: "Popcake", price: 1500, priceLabel: "$1.500 c/u", shortDesc: "Popcake artesanal por unidad · Podés indicar temática o decoración en aclaraciones.", detail: "Popcake artesanal por unidad.", type: "theme_note", perUnitLabel: true, adminProductId: "popcake" },
  { id: "oreos_banadas", category: "candybar", icon: SKETCHES.candy, name: "Oreos Bañadas", price: 2000, priceLabel: "$2.000 c/u", shortDesc: "Oreos bañadas por unidad · Podés indicar temática o decoración en aclaraciones.", detail: "Galletitas Oreo bañadas en chocolate por unidad.", type: "theme_note", perUnitLabel: true, adminProductId: "oreos_banadas" },

  /* 5. ALFAJORES, BOCADITOS Y SHOTS */
  { id: "alfa_maicena", category: "alfajores_bocaditos_shots", icon: SKETCHES.alfajor, name: "Alfajor de Maicena x24", price: 17000, priceLabel: "$17.000", shortDesc: "24 alfajorcitos tiernos de maicena con dulce de leche y coco.", detail: "Tapitas suaves de maicena rellenas con dulce de leche y coco.", type: "simple", adminProductId: "alfa_maicena" },
  { id: "alfa_chocolate", category: "alfajores_bocaditos_shots", icon: SKETCHES.alfajor, name: "Alfajor de Chocolate x12", price: 15000, priceLabel: "$15.000", shortDesc: "12 alfajorcitos de chocolate rellenos con dulce de leche y bañados en chocolate.", detail: "Tapitas de chocolate rellenas con dulce de leche y cubiertas de chocolate.", type: "simple", adminProductId: "alfa_chocolate" },
  { id: "alfa_vainilla_choco", category: "alfajores_bocaditos_shots", icon: SKETCHES.alfajor, name: "Alfajor Vainilla x12", price: 15000, priceLabel: "$15.000", shortDesc: "12 alfajorcitos de vainilla rellenos con dulce de leche y bañados en chocolate", detail: "Tapitas de vainilla rellenas con dulce de leche y cubiertas de chocolate ", type: "simple", adminProductId: "alfa_chocolate" },
  { id: "bocaditos_24", category: "alfajores_bocaditos_shots", icon: SKETCHES.bocadito, name: "Bocaditos x24", price: 30000, priceLabel: "$30.000", shortDesc: "Bandeja de 24 bocaditos · Elegí hasta 3 gustos.", detail: "Bandeja de 24 bocaditos artesanales. Elegí hasta 3 gustos por bandeja.", type: "bocaditos_multi", adminProductId: "bocaditos_24" },
  { id: "shot_unidad", category: "alfajores_bocaditos_shots", icon: SKETCHES.shot, name: "Shots por unidad", price: 3000, priceLabel: "$3.000 c/u", shortDesc: "$3.000 cada unidad · Elegí cuántos querés de cada gusto.", detail: "Vasitos individuales a $3.000 c/u. Sumá o restá unidades en cada gusto según lo que quieras.", type: "shots_per_taste", perUnitLabel: true, adminProductId: "shot_unidad" },

  /* 6. COOKIES Y MUFFINS */
  { id: "galle_deco", category: "cookies_muffins", icon: SKETCHES.cookie, name: "Cookies x12", price: 30000, priceLabel: "$30.000", shortDesc: "12 cookies de vainilla o chocolate · Podés indicar temática o decoración en aclaraciones.", detail: "12 cookies artesanales de vainilla o chocolate.", type: "cookies_theme", adminProductId: "galle_deco" },
  { id: "cupcakes_20", category: "cookies_muffins", icon: SKETCHES.muffin, name: "Muffins / Cupcakes", price: 2000, priceLabel: "$2.000 c/u", shortDesc: "$2.000 c/u · Podés indicar temática o decoración en aclaraciones.", detail: "Muffins / cupcakes artesanales por unidad.", type: "theme_note", perUnitLabel: true, adminProductId: "cupcakes_20" }
];

/* ================= SINCRONIZACIÓN DE PRECIOS DESDE AMANDES GESTIÓN ================= */
function applySyncedPricesFromAdmin(adminProducts) {
  if (!Array.isArray(adminProducts) || adminProducts.length === 0) return;

  const priceByAdminId = new Map();
  adminProducts.forEach(ap => {
    if (ap && ap.id && typeof ap.currentPrice !== "undefined") {
      const parsed = Number(ap.currentPrice);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        priceByAdminId.set(String(ap.id), parsed);
      }
    }
  });

  if (priceByAdminId.size === 0) return;

  PRODUCTS.forEach(prod => {
    const key = prod.adminProductId || prod.id;
    if (priceByAdminId.has(key)) {
      const newPrice = priceByAdminId.get(key);
      prod.price = newPrice;
      prod.priceLabel = prod.perUnitLabel ? `${formatARS(newPrice)} c/u` : formatARS(newPrice);
    }
  });

  if (priceByAdminId.has("shot_unidad")) {
    SHOT_UNIT_PRICE = priceByAdminId.get("shot_unidad");
    const shotsSec = SECTIONS.find(s => s.id === "alfajores_bocaditos_shots");
    if (shotsSec) {
      shotsSec.desc = `Alfajores de maicena, chocolate y vainilla, bandejas de 24 bocaditos y shots por unidad (${formatARS(SHOT_UNIT_PRICE)} c/u).`;
    }
    const shotProd = PRODUCTS.find(p => p.id === "shot_unidad");
    if (shotProd) {
      shotProd.shortDesc = `${formatARS(SHOT_UNIT_PRICE)} cada unidad · Elegí cuántos querés de cada gusto.`;
      shotProd.detail = `Vasitos individuales a ${formatARS(SHOT_UNIT_PRICE)} c/u. Sumá o restá unidades en cada gusto según lo que quieras.`;
    }
  }
}

async function syncPricesFromSupabase() {
  if (!sbClient) return;
  try {
    const { data, error } = await sbClient
      .from("amandes_state")
      .select("payload")
      .eq("id", "amandes_main")
      .maybeSingle();

    if (error || !data?.payload?.products) return;

    applySyncedPricesFromAdmin(data.payload.products);
    if (currentView === "catalog") renderCatalog();
    if (activeProd && !document.getElementById("product-modal")?.classList.contains("hidden")) {
      if (activeProd.type === "shots_per_taste") renderShotTasteCounters();
      refreshModalPrice();
    }
    renderOrderReview();
  } catch (_err) {
    // Mantiene precios por defecto de PRODUCTS si no hay red o RLS restringe lectura pública
  }
}

let currentView = "hero"; // "hero" | "sections" | "catalog"
let currentCat = "tortas";
let cart = [];
let activeProd = null;
let selectedBocaditoTastes = ["Lemon pie"];
let shotQuantitiesByTaste = {};

function initShotQuantities() {
  shotQuantitiesByTaste = {};
  SHOTS_TASTES_INFO.forEach(t => {
    shotQuantitiesByTaste[t.name] = 0;
  });
  shotQuantitiesByTaste["Cheesecake"] = 1;
}

function getShotsTotalUnits() {
  return Object.values(shotQuantitiesByTaste).reduce((acc, n) => acc + (Number(n) || 0), 0);
}

function hasCakeDecorationQuoteItem() {
  return cart.some(item => item.needsQuote === true);
}

function hasThemeItem() {
  return cart.some(item => item.hasTheme === true && item.needsQuote !== true);
}

function getRequiredLeadDays() {
  if (cart.length === 0) return 3;
  const needsSevenDays = cart.some(item => {
    if (item.needsQuote === true) return true;
    if (SEVEN_DAY_CATEGORIES.has(item.category)) return true;
    if (SEVEN_DAY_PRODUCT_IDS.has(item.productId)) return true;
    return false;
  });
  return needsSevenDays ? 7 : 3;
}

function getMinPickupDate() {
  const leadDays = getRequiredLeadDays();
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + leadDays);
  // Domingos sin entregas (0 = domingo): pasa al lunes siguiente
  if (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

function syncPickupHeadingAndDate() {
  const leadDays = getRequiredLeadDays();
  const headingEl = document.getElementById("pickup-days-heading");
  const helpEl = document.getElementById("pickup-days-help");
  if (headingEl) {
    headingEl.textContent = `Día para retirarlo (${leadDays} días después de encargarlo)`;
  }
  if (helpEl) {
    helpEl.textContent = leadDays === 7
      ? "Tu pedido incluye productos con elaboración/decoración (mínimo 7 días de anticipación, lunes a sábado):"
      : "Tu pedido es de productos simples sin decoración (mínimo 3 días de anticipación, lunes a sábado):";
  }

  minDateObj = getMinPickupDate();
  const minISO = toISO(minDateObj);
  if (!selectedDateISO || selectedDateISO < minISO || isSundayISO(selectedDateISO)) {
    selectedDateISO = minISO;
  }
  calViewYear = minDateObj.getFullYear();
  calViewMonth = minDateObj.getMonth();
}

function toISO(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
}

function formatDateAR(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function isSundayISO(iso) {
  if (!iso) return false;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getDay() === 0;
}

let minDateObj = getMinPickupDate();
let selectedDateISO = toISO(minDateObj);
let calViewYear = minDateObj.getFullYear();
let calViewMonth = minDateObj.getMonth();
let selectedShift = "TURNO MAÑANA (10 a 13 hs)";

function updateViewVisibility() {
  const heroEl = document.getElementById("hero-landing");
  const secEl = document.getElementById("sections-view");
  const catEl = document.getElementById("catalog-view");

  heroEl?.classList.toggle("hidden", currentView !== "hero");
  secEl?.classList.toggle("hidden", currentView !== "sections");
  catEl?.classList.toggle("hidden", currentView !== "catalog");
}

function showView(viewName) {
  currentView = viewName;
  updateViewVisibility();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("start-order-btn")?.addEventListener("click", () => {
  renderSectionsList();
  showView("sections");
});

document.getElementById("brand-home-btn")?.addEventListener("click", () => {
  showView("hero");
});

document.getElementById("back-to-hero-btn")?.addEventListener("click", () => {
  showView("hero");
});

document.getElementById("back-to-sections-btn")?.addEventListener("click", () => {
  renderSectionsList();
  showView("sections");
});

function renderSectionsList() {
  const list = document.getElementById("sections-list");
  if (!list) return;
  list.className = "sections-grid-2x3";
  list.innerHTML = "";

  SECTIONS.forEach(sec => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "sec-box-2x3";
    card.innerHTML = `
      <div class="sec-box-icon">${sec.icon}</div>
      <span class="sec-box-name">${sec.title}</span>
    `;
    card.addEventListener("click", () => {
      currentCat = sec.id;
      renderCatalog();
      showView("catalog");
    });
    list.appendChild(card);
  });
}

function renderCatalog() {
  const sec = SECTIONS.find(s => s.id === currentCat) || SECTIONS[0];
  const banner = document.getElementById("section-banner");
  if (banner) {
    banner.innerHTML = `
      ${sec.icon}
      <div>
        <h2>${sec.title}</h2>
        <p>${sec.desc}</p>
      </div>
    `;
  }

  const grid = document.getElementById("catalog-grid");
  if (!grid) return;
  grid.innerHTML = "";

  PRODUCTS.filter(p => p.category === currentCat).forEach(prod => {
    const block = document.createElement("article");
    block.className = "prod-block";
    const descHtml = prod.shortDesc ? `<p class="prod-short-desc">${prod.shortDesc}</p>` : "";
    block.innerHTML = `
      <div class="prod-block-top">
        <div class="prod-sketch">${prod.icon}</div>
        <div class="prod-info">
          <div class="prod-title-row">
            <h3>${prod.name}</h3>
            <span class="prod-price-pill">${prod.priceLabel || formatARS(prod.price)}</span>
          </div>
          ${descHtml}
        </div>
      </div>
      <div class="prod-block-foot">
        <span>Elegir opciones y cantidad</span>
        <svg class="fine-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="13 6 19 12 13 18" />
        </svg>
      </div>
    `;
    block.addEventListener("click", () => openProductModal(prod));
    grid.appendChild(block);
  });
}

function isCakeDecoQuoteSelected() {
  const sel = document.getElementById("opt-deco-level");
  return sel ? sel.value === "developed" : false;
}

function refreshModalPrice() {
  if (!activeProd) return;
  const qtyEl = document.getElementById("pm-qty");
  const qtyBox = qtyEl?.closest(".qty-price-box")?.firstElementChild;
  const preview = document.getElementById("pm-price-preview");
  const label = document.getElementById("pm-price-label");
  const quoteBox = document.getElementById("deco-quote-fields");

  if (activeProd.type === "shots_per_taste") {
    const totalShots = getShotsTotalUnits();
    if (qtyBox) qtyBox.classList.add("hidden");
    if (label) label.textContent = `Total (${totalShots} ${totalShots === 1 ? "shot" : "shots"} · ${formatARS(SHOT_UNIT_PRICE)} c/u)`;
    if (preview) preview.textContent = formatARS(totalShots * SHOT_UNIT_PRICE);
    return;
  }

  if (qtyBox) qtyBox.classList.remove("hidden");
  const qty = Math.max(1, Number(qtyEl?.value || 1));

  const isCake = activeProd.type === "torta_deco_box" || activeProd.type === "torta_deco_simple";
  if (isCake && isCakeDecoQuoteSelected()) {
    if (label) label.textContent = "Decoración de torta";
    if (preview) preview.textContent = "A cotizar";
    quoteBox?.classList.remove("hidden");
  } else {
    if (label) label.textContent = "Precio";
    if (preview) preview.textContent = formatARS(activeProd.price * qty);
    quoteBox?.classList.add("hidden");
  }
}

function renderFillingsSelects(count) {
  const box = document.getElementById("fillings-container");
  if (!box) return;
  const n = Number(count || 2);
  let html = "";
  for (let i = 1; i <= n; i++) {
    html += `
      <div class="field">
        <label for="fill-sel-${i}">Gusto del relleno ${i}</label>
        <select id="fill-sel-${i}">
          ${TORTA_FILLINGS.map(f => `<option value="${f}">${f}</option>`).join("")}
        </select>
      </div>
    `;
  }
  box.innerHTML = html;
}

function buildCakeDecoSelectorHtml() {
  return `
    <div class="field">
      <label for="opt-deco-level">Decoración de la torta</label>
      <select id="opt-deco-level">
        <option value="basic">Decorado básico liso (incluido)</option>
        <option value="developed">Decoración personalizada / temática (a cotizar con la emprendedora)</option>
      </select>
    </div>
    <div id="deco-quote-fields" class="hidden">
      <div class="deco-quote-box">
        <strong>Cotización de decoración con la emprendedora</strong>
        <p>Si elegís decoración personalizada o temática, podés detallar la temática en aclaraciones y al confirmar te llevaremos a WhatsApp para coordinar la cotización con tu número de pedido.</p>
      </div>
    </div>
  `;
}

function buildThemeNoteInfoHtml(titleText) {
  return `
    <div class="deco-quote-box">
      <strong>${titleText}</strong>
      <p>Podés escribir la temática, estilo de decoración o dedicatoria que querés en el campo de aclaraciones aquí abajo.</p>
    </div>
  `;
}

function renderShotTasteCounters() {
  const container = document.getElementById("shots-counters-list");
  if (!container) return;
  container.innerHTML = "";

  SHOTS_TASTES_INFO.forEach(item => {
    const count = Number(shotQuantitiesByTaste[item.name] || 0);
    const row = document.createElement("div");
    row.className = "review-item";
    row.style.alignItems = "center";
    row.innerHTML = `
      <div>
        <strong>${item.name} · ${formatARS(SHOT_UNIT_PRICE)} c/u</strong>
        <p>${item.desc}</p>
      </div>
      <div class="qty-stepper">
        <button type="button" class="step-btn shot-minus" aria-label="Restar ${item.name}">-</button>
        <span style="min-width:26px; text-align:center; font-weight:600; color:var(--navy);">${count}</span>
        <button type="button" class="step-btn shot-plus" aria-label="Sumar ${item.name}">+</button>
      </div>
    `;

    row.querySelector(".shot-minus")?.addEventListener("click", () => {
      shotQuantitiesByTaste[item.name] = Math.max(0, (shotQuantitiesByTaste[item.name] || 0) - 1);
      renderShotTasteCounters();
      refreshModalPrice();
    });

    row.querySelector(".shot-plus")?.addEventListener("click", () => {
      shotQuantitiesByTaste[item.name] = (shotQuantitiesByTaste[item.name] || 0) + 1;
      renderShotTasteCounters();
      refreshModalPrice();
    });

    container.appendChild(row);
  });
}

function openProductModal(prod) {
  activeProd = prod;
  selectedBocaditoTastes = ["Lemon pie"];
  initShotQuantities();
  const sec = SECTIONS.find(s => s.id === prod.category);

  document.getElementById("pm-icon").innerHTML = prod.icon;
  document.getElementById("pm-name").textContent = prod.name;
  document.getElementById("pm-subtitle").textContent = sec ? sec.title : "";

  const detailCard = document.getElementById("pm-detail-card");
  if (prod.detail) {
    detailCard?.classList.remove("hidden");
    document.getElementById("pm-detail").textContent = prod.detail;
  } else {
    detailCard?.classList.add("hidden");
  }

  document.getElementById("pm-notes").value = "";
  document.getElementById("pm-qty").value = "1";

  const opts = document.getElementById("pm-options");
  opts.innerHTML = "";

  if (prod.type === "torta_deco_box") {
    opts.innerHTML = `
      <div class="field">
        <label for="opt-base">Bizcochuelo</label>
        <select id="opt-base">
          <option value="Vainilla">Bizcochuelo de Vainilla</option>
          <option value="Chocolate">Bizcochuelo de Chocolate</option>
        </select>
      </div>
      <div id="fillings-container"></div>
      ${buildCakeDecoSelectorHtml()}
    `;
    renderFillingsSelects(prod.fillingsCount || 2);
  } else if (prod.type === "torta_deco_simple") {
    opts.innerHTML = buildCakeDecoSelectorHtml();
  } else if (prod.type === "theme_note") {
    opts.innerHTML = buildThemeNoteInfoHtml("Temática, decoración o dedicatoria");
  } else if (prod.type === "budin_shape") {
    opts.innerHTML = `
      <div class="field">
        <label for="opt-budin-shape">Formato del budín</label>
        <select id="opt-budin-shape">
          <option value="Redondo">Redondo</option>
          <option value="Lingote">Lingote</option>
        </select>
      </div>
    `;
  } else if (prod.type === "choice") {
    opts.innerHTML = `
      <div class="field">
        <label for="opt-choice">${prod.choiceLabel || "Opción"}</label>
        <select id="opt-choice">
          ${(prod.choices || []).map(c => `<option value="${c}">${c}</option>`).join("")}
        </select>
      </div>
    `;
  } else if (prod.type === "cookies_theme") {
    opts.innerHTML = `
      <div class="field">
        <label for="opt-cookie-flavor">Sabor de las galletitas</label>
        <select id="opt-cookie-flavor">
          <option value="Vainilla">Vainilla</option>
          <option value="Chocolate">Chocolate</option>
        </select>
      </div>
      ${buildThemeNoteInfoHtml("Temática, decoración o dedicatoria")}
    `;
  } else if (prod.type === "bocaditos_multi") {
    const guideHtml = BOCADITO_TASTES_INFO.map(t =>
      `<div class="taste-guide-item"><strong>${t.name}:</strong> ${t.desc}</div>`
    ).join("");

    opts.innerHTML = `
      <div class="taste-guide-box">
        <span class="taste-guide-title">Detalle de cada gusto</span>
        <div class="taste-guide-list">${guideHtml}</div>
      </div>
      <div class="field">
        <label>Gustos (elegí hasta 3 gustos · <span id="boc-count">1</span>/3)</label>
        <div class="shots-grid" id="boc-options-grid"></div>
      </div>
    `;
    const grid = document.getElementById("boc-options-grid");
    BOCADITO_TASTES_INFO.forEach(item => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `shot-opt ${selectedBocaditoTastes.includes(item.name) ? "active" : ""}`;
      b.textContent = item.name;
      b.addEventListener("click", () => {
        if (selectedBocaditoTastes.includes(item.name)) {
          if (selectedBocaditoTastes.length > 1) {
            selectedBocaditoTastes = selectedBocaditoTastes.filter(t => t !== item.name);
            b.classList.remove("active");
          }
        } else {
          if (selectedBocaditoTastes.length >= 3) {
            alert("Podés elegir hasta 3 gustos por bandeja.");
            return;
          }
          selectedBocaditoTastes.push(item.name);
          b.classList.add("active");
        }
        document.getElementById("boc-count").textContent = String(selectedBocaditoTastes.length);
      });
      grid?.appendChild(b);
    });
  } else if (prod.type === "shots_per_taste") {
    opts.innerHTML = `
      <div class="field">
        <label>Elegí cuántos shots querés de cada gusto (${formatARS(SHOT_UNIT_PRICE)} c/u)</label>
        <div id="shots-counters-list" class="review-list" style="margin-bottom:0;"></div>
      </div>
    `;
    renderShotTasteCounters();
  }

  document.getElementById("opt-deco-level")?.addEventListener("change", refreshModalPrice);
  refreshModalPrice();
  document.getElementById("product-modal")?.classList.remove("hidden");
}

document.getElementById("qty-minus")?.addEventListener("click", () => {
  const q = document.getElementById("pm-qty");
  q.value = String(Math.max(1, Number(q.value || 1) - 1));
  refreshModalPrice();
});

document.getElementById("qty-plus")?.addEventListener("click", () => {
  const q = document.getElementById("pm-qty");
  q.value = String(Math.max(1, Number(q.value || 1) + 1));
  refreshModalPrice();
});

document.getElementById("pm-qty")?.addEventListener("input", refreshModalPrice);
document.getElementById("close-pm-btn")?.addEventListener("click", () => document.getElementById("product-modal")?.classList.add("hidden"));
document.getElementById("product-modal-bg")?.addEventListener("click", () => document.getElementById("product-modal")?.classList.add("hidden"));

document.getElementById("confirm-add-btn")?.addEventListener("click", () => {
  if (!activeProd) return;
  const notes = document.getElementById("pm-notes")?.value.trim() || "";

  if (activeProd.type === "shots_per_taste") {
    const chosenEntries = Object.entries(shotQuantitiesByTaste).filter(([, n]) => Number(n) > 0);
    const totalShots = chosenEntries.reduce((acc, [, n]) => acc + Number(n), 0);
    if (totalShots <= 0) {
      alert("Sumá al menos 1 shot usando el botón + en el gusto que prefieras.");
      return;
    }

    const breakdownText = chosenEntries.map(([taste, n]) => `${n}x ${taste}`).join(", ");
    let details = `Por gusto (${formatARS(SHOT_UNIT_PRICE)} c/u): ${breakdownText}`;
    if (notes) details = `${details} · Aclaraciones / temática / dedicatoria: ${notes}`;

    cart.push({
      rowId: "ROW-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
      productId: activeProd.adminProductId || "shot_unidad",
      category: activeProd.category,
      title: `Shots (${totalShots} ${totalShots === 1 ? "unidad" : "unidades"})`,
      qty: totalShots,
      totalPrice: totalShots * SHOT_UNIT_PRICE,
      needsQuote: false,
      hasTheme: false,
      details,
      notes
    });

    document.getElementById("product-modal")?.classList.add("hidden");
    renderOrderReview();
    return;
  }

  const qty = Math.max(1, Number(document.getElementById("pm-qty")?.value || 1));
  let title = activeProd.name;
  let details = "";
  let adminProductId = activeProd.adminProductId || null;
  let needsQuote = false;
  let hasTheme = false;
  let totalPrice = activeProd.price * qty;

  if (activeProd.type === "torta_deco_box") {
    const base = document.getElementById("opt-base")?.value || "Vainilla";
    const fc = Number(activeProd.fillingsCount || 2);
    const chosen = [];
    for (let i = 1; i <= fc; i++) {
      const val = document.getElementById(`fill-sel-${i}`)?.value;
      if (val) chosen.push(val);
    }
    const baseCode = base === "Chocolate" ? "choco" : "vai";
    adminProductId = `torta_${baseCode}_${activeProd.sizeCode}`;
    title = `Bizcochuelo ${base} N° ${activeProd.sizeCode} (${fc} rellenos)`;

    const decoLevel = document.getElementById("opt-deco-level")?.value || "basic";
    if (decoLevel === "developed") {
      needsQuote = true;
      totalPrice = 0;
      details = `${fc} rellenos: ${chosen.join(" + ")} · Decoración a cotizar por WhatsApp`;
    } else {
      details = `${fc} rellenos: ${chosen.join(" + ")} · Decorado básico liso`;
    }
  } else if (activeProd.type === "torta_deco_simple") {
    const decoLevel = document.getElementById("opt-deco-level")?.value || "basic";
    if (decoLevel === "developed") {
      needsQuote = true;
      totalPrice = 0;
      details = "Decoración a cotizar por WhatsApp";
    } else {
      details = "Decorado básico liso";
    }
  } else if (activeProd.type === "theme_note") {
    hasTheme = false;
    details = notes ? `Temática / decoración / dedicatoria: ${notes}` : "Selección clásica";
  } else if (activeProd.type === "budin_shape") {
    const shape = document.getElementById("opt-budin-shape")?.value || "Redondo";
    title = `${activeProd.name} (${shape})`;
    details = `Formato: ${shape}`;
  } else if (activeProd.type === "choice") {
    const ch = document.getElementById("opt-choice")?.value || "";
    details = `${activeProd.choiceLabel || "Opción"}: ${ch}`;
  } else if (activeProd.type === "cookies_theme") {
    hasTheme = false;
    const flavor = document.getElementById("opt-cookie-flavor")?.value || "Vainilla";
    details = notes ? `Sabor: ${flavor} · Temática / decoración / dedicatoria: ${notes}` : `Sabor: ${flavor}`;
  } else if (activeProd.type === "bocaditos_multi") {
    details = `Gustos (${selectedBocaditoTastes.length}/3): ${selectedBocaditoTastes.join(", ")}`;
  }

  if (notes && activeProd.type !== "theme_note" && activeProd.type !== "cookies_theme") {
    details = details ? `${details} · Aclaraciones / temática / dedicatoria: ${notes}` : `Aclaraciones / temática / dedicatoria: ${notes}`;
  }

  cart.push({
    rowId: "ROW-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
    productId: adminProductId,
    category: activeProd.category,
    title,
    qty,
    totalPrice,
    needsQuote,
    hasTheme,
    details,
    notes
  });

  document.getElementById("product-modal")?.classList.add("hidden");
  renderOrderReview();
});

function buildCartItemRow(item) {
  const row = document.createElement("div");
  row.className = "review-item";
  const priceDisplay = item.needsQuote ? "A cotizar" : formatARS(item.totalPrice);
  row.innerHTML = `
    <div>
      <strong>${item.qty}x ${item.title}</strong>
      <p>${item.details || "Selección clásica"}</p>
    </div>
    <div class="review-item-actions">
      <span>${priceDisplay}</span>
      <button type="button" class="btn-remove">Quitar</button>
    </div>
  `;
  row.querySelector(".btn-remove").addEventListener("click", () => {
    cart = cart.filter(x => x.rowId !== item.rowId);
    renderOrderReview();
  });
  return row;
}

function renderOrderReview() {
  const totalUnits = cart.reduce((a, b) => a + b.qty, 0);
  const listSum = cart.reduce((a, b) => a + b.totalPrice, 0);
  const hasQuote = hasCakeDecorationQuoteItem();

  const totalLabelText = hasQuote
    ? (listSum > 0 ? `${formatARS(listSum)} + deco torta a cotizar` : "Deco torta a cotizar")
    : formatARS(listSum);

  const topCountEl = document.getElementById("top-cart-count");
  const topTotalEl = document.getElementById("top-cart-total");
  if (topCountEl) topCountEl.textContent = String(totalUnits);
  if (topTotalEl) topTotalEl.textContent = totalLabelText;

  const drawerEmptyEl = document.getElementById("drawer-order-empty");
  const drawerListEl = document.getElementById("drawer-order-list");
  const drawerFootEl = document.getElementById("drawer-order-footer");

  if (cart.length === 0) {
    drawerEmptyEl?.classList.remove("hidden");
    drawerListEl?.classList.add("hidden");
    drawerFootEl?.classList.add("hidden");
    return;
  }

  drawerEmptyEl?.classList.add("hidden");
  drawerListEl?.classList.remove("hidden");
  drawerFootEl?.classList.remove("hidden");

  const leadDays = getRequiredLeadDays();
  const subLabel = hasQuote
    ? `Incluye torta a cotizar · Mínimo ${leadDays} días de anticipación`
    : `Mínimo ${leadDays} días de anticipación · 10% off efectivo`;

  const drawerSubLabel = document.getElementById("drawer-subtotal-label");
  const drawerTotalEl = document.getElementById("drawer-order-total");
  if (drawerSubLabel) drawerSubLabel.textContent = subLabel;
  if (drawerTotalEl) drawerTotalEl.textContent = totalLabelText;

  if (drawerListEl) {
    drawerListEl.innerHTML = "";
    cart.forEach(item => drawerListEl.appendChild(buildCartItemRow(item)));
  }
}

function openMyOrderDrawer() {
  renderOrderReview();
  document.getElementById("my-order-drawer")?.classList.remove("hidden");
}

function closeMyOrderDrawer() {
  document.getElementById("my-order-drawer")?.classList.add("hidden");
}

document.getElementById("open-cart-top-btn")?.addEventListener("click", openMyOrderDrawer);
document.getElementById("close-drawer-btn")?.addEventListener("click", closeMyOrderDrawer);
document.getElementById("my-order-drawer-bg")?.addEventListener("click", closeMyOrderDrawer);

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

function renderPickupCalendar() {
  const grid = document.getElementById("cal-days-grid");
  const label = document.getElementById("cal-month-label");
  const selText = document.getElementById("selected-date-text");
  if (!grid || !label) return;

  label.textContent = `${MONTH_NAMES[calViewMonth]} ${calViewYear}`;
  if (selText) selText.textContent = formatDateAR(selectedDateISO);

  grid.innerHTML = "";
  const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
  const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("span");
    empty.className = "cal-day-empty";
    grid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dObj = new Date(calViewYear, calViewMonth, day);
    dObj.setHours(0, 0, 0, 0);
    const iso = toISO(dObj);
    const isSunday = dObj.getDay() === 0;
    const isDisabled = dObj < minDateObj || isSunday;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cal-day-btn ${!isSunday && iso === selectedDateISO ? "selected" : ""} ${isSunday ? "cal-day-sunday" : ""}`;
    btn.textContent = String(day);
    btn.disabled = isDisabled;
    if (isSunday) {
      btn.title = "Domingos sin entregas (lunes a sábado)";
    }

    if (!isDisabled) {
      btn.addEventListener("click", () => {
        selectedDateISO = iso;
        renderPickupCalendar();
      });
    }
    grid.appendChild(btn);
  }
}

document.getElementById("cal-prev-btn")?.addEventListener("click", () => {
  calViewMonth--;
  if (calViewMonth < 0) {
    calViewMonth = 11;
    calViewYear--;
  }
  renderPickupCalendar();
});

document.getElementById("cal-next-btn")?.addEventListener("click", () => {
  calViewMonth++;
  if (calViewMonth > 11) {
    calViewMonth = 0;
    calViewYear++;
  }
  renderPickupCalendar();
});

document.querySelectorAll(".shift-card").forEach(card => {
  card.addEventListener("click", () => {
    document.querySelectorAll(".shift-card").forEach(c => c.classList.remove("active"));
    card.classList.add("active");
    selectedShift = card.dataset.shift || "TURNO MAÑANA (10 a 13 hs)";
  });
});

function getSelectedPaymentMethod() {
  if (hasCakeDecorationQuoteItem()) return "A cotizar por WhatsApp";
  const checked = document.querySelector('input[name="paymentMethod"]:checked');
  return checked ? checked.value : "Transferencia Bancaria";
}

function updateCheckoutTotals() {
  const quoteOnly = hasCakeDecorationQuoteItem();
  const paySection = document.getElementById("payment-section");
  const quoteBox = document.getElementById("quote-notice-box");
  const titleEl = document.getElementById("checkout-title");
  const submitBtn = document.getElementById("submit-order-btn");

  if (quoteOnly) {
    paySection?.classList.add("hidden");
    quoteBox?.classList.remove("hidden");
    if (titleEl) titleEl.textContent = "Enviar pedido y cotizar decoración de torta";
    if (submitBtn) submitBtn.textContent = "Confirmar e ir a WhatsApp";
    return;
  }

  paySection?.classList.remove("hidden");
  quoteBox?.classList.add("hidden");
  if (titleEl) titleEl.textContent = "Completar encargo";
  if (submitBtn) submitBtn.textContent = "Confirmar pedido";

  const listSum = cart.reduce((a, b) => a + b.totalPrice, 0);
  const method = getSelectedPaymentMethod();
  const isCash = method === "Efectivo";
  const discount = isCash ? Math.round(listSum * 0.1) : 0;
  const finalTotal = listSum - discount;

  document.getElementById("chk-list-total").textContent = formatARS(listSum);
  const discLine = document.getElementById("chk-discount-line");
  if (isCash) {
    discLine?.classList.remove("hidden");
    document.getElementById("chk-discount-val").textContent = "-" + formatARS(discount);
  } else {
    discLine?.classList.add("hidden");
  }
  document.getElementById("chk-final-total").textContent = formatARS(finalTotal);

  document.getElementById("transfer-box")?.classList.toggle("hidden", isCash);
  document.getElementById("pay-card-transfer")?.classList.toggle("active", !isCash);
  document.getElementById("pay-card-cash")?.classList.toggle("active", isCash);
}

document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
  radio.addEventListener("change", updateCheckoutTotals);
});

function openCheckoutModal() {
  if (cart.length === 0) return;
  closeMyOrderDrawer();
  selectedDateISO = "";
  syncPickupHeadingAndDate();
  renderPickupCalendar();

  document.getElementById("alias-display").textContent = AMANDES_ALIAS;
  document.getElementById("checkout-form")?.classList.remove("hidden");
  document.getElementById("checkout-done")?.classList.add("hidden");
  updateCheckoutTotals();
  document.getElementById("checkout-modal")?.classList.remove("hidden");
}

document.getElementById("drawer-encargar-btn")?.addEventListener("click", openCheckoutModal);

document.getElementById("close-checkout-btn")?.addEventListener("click", () => document.getElementById("checkout-modal")?.classList.add("hidden"));
document.getElementById("checkout-modal-bg")?.addEventListener("click", () => document.getElementById("checkout-modal")?.classList.add("hidden"));

document.getElementById("done-finish-btn")?.addEventListener("click", () => {
  document.getElementById("checkout-modal")?.classList.add("hidden");
  showView("hero");
});

function saveLocalInboxBackup(orderObj) {
  try {
    const raw = localStorage.getItem(LOCAL_INBOX_KEY);
    let list = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(x => x.id === orderObj.id);
    if (idx >= 0) list[idx] = orderObj;
    else list.unshift(orderObj);
    list = list.slice(0, 15);
    localStorage.setItem(LOCAL_INBOX_KEY, JSON.stringify(list));
  } catch (_e) {}
}

async function sendOrderToSupabaseInbox(orderId, payloadOrder) {
  if (!sbClient) return false;
  try {
    const { error } = await sbClient
      .from("amandes_orders_inbox")
      .upsert({ id: orderId, order_data: payloadOrder }, { onConflict: "id" });
    if (!error) return true;

    const { error: insertError } = await sbClient
      .from("amandes_orders_inbox")
      .insert({ id: orderId, order_data: payloadOrder });
    if (!insertError) return true;

    console.warn("Supabase inbox warning:", error.message || insertError.message);
    return false;
  } catch (err) {
    console.warn("Supabase inbox network warning:", err);
    return false;
  }
}

function buildWhatsappOrderMessage({ orderId, clientName, clientPhone, dateLabel, shift, lines, method, finalTotal, quoteOnly, hasTheme }) {
  let headerText = `Hola AMANDES, acabo de realizar mi pedido (${orderId}):`;

  if (quoteOnly) {
    headerText = CAKE_QUOTE_WHATSAPP_TEXT;
  } else if (method === "Transferencia Bancaria") {
    headerText = RECEIPT_WHATSAPP_TEXT;
  } else if (hasTheme) {
    headerText = THEME_WHATSAPP_TEXT;
  }

  const totalText = quoteOnly ? "Decoración a cotizar" : formatARS(finalTotal);

  return [
    headerText,
    "",
    `Pedido: ${orderId}`,
    `Cliente: ${clientName} (${clientPhone})`,
    `Retiro: ${dateLabel} · ${shift}`,
    `Pago: ${method} · Total: ${totalText}`,
    "Detalle:",
    lines
  ].join("\n");
}

document.getElementById("checkout-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (cart.length === 0) return;

  const minAllowedISO = toISO(getMinPickupDate());
  if (isSundayISO(selectedDateISO) || selectedDateISO < minAllowedISO) {
    const leadDays = getRequiredLeadDays();
    alert(`Seleccioná una fecha válida de lunes a sábado con al menos ${leadDays} días de anticipación.`);
    return;
  }

  const quoteOnly = hasCakeDecorationQuoteItem();
  const themePresent = hasThemeItem();
  const method = getSelectedPaymentMethod();
  const isTransfer = !quoteOnly && method === "Transferencia Bancaria";

  const submitBtn = document.getElementById("submit-order-btn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Enviando pedido...";

  const listSum = cart.reduce((a, b) => a + b.totalPrice, 0);
  const discount = (!quoteOnly && method === "Efectivo") ? Math.round(listSum * 0.1) : 0;
  const finalTotal = quoteOnly ? 0 : (listSum - discount);

  const clientName = document.getElementById("client-name")?.value.trim() || "";
  const clientPhone = document.getElementById("client-phone")?.value.trim() || "";
  const dateLabel = formatDateAR(selectedDateISO);
  const orderId = "WEB-" + Date.now().toString().slice(-6);

  const mappedItems = cart.map(i => ({
    productId: i.productId,
    title: i.title,
    qty: i.qty,
    totalPrice: i.totalPrice,
    needsQuote: Boolean(i.needsQuote),
    hasTheme: Boolean(i.hasTheme),
    details: i.details,
    notes: i.notes || ""
  }));

  const payloadOrder = {
    id: orderId,
    source: "web_clientes",
    createdAt: new Date().toISOString(),
    deliveryDateISO: selectedDateISO,
    deliveryDateLabel: dateLabel,
    deliverySlot: selectedShift,
    clientName,
    clientPhone,
    items: mappedItems,
    listTotal: listSum,
    discount,
    finalTotal,
    profitContribution: quoteOnly ? 0 : finalTotal,
    requiresQuote: quoteOnly,
    hasTheme: themePresent,
    paymentMethod: method,
    status: quoteOnly ? "A cotizar" : "Pendiente",
    stockDeducted: false,
    saleRegistered: false
  };

  saveLocalInboxBackup(payloadOrder);
  const syncedCloud = await sendOrderToSupabaseInbox(orderId, payloadOrder);

  submitBtn.disabled = false;
  submitBtn.textContent = quoteOnly ? "Confirmar e ir a WhatsApp" : "Confirmar pedido";

  const lines = mappedItems.map(i => `- ${i.qty}x ${i.title} (${i.details || "Selección clásica"})`).join("\n");
  const waMessage = buildWhatsappOrderMessage({
    orderId,
    clientName,
    clientPhone,
    dateLabel,
    shift: selectedShift,
    lines,
    method,
    finalTotal,
    quoteOnly,
    hasTheme: themePresent
  });

  const directWaLink = waUrl(waMessage);
  document.getElementById("friend-phone-label").textContent = AMANDES_PHONE_DISPLAY;
  document.getElementById("done-wa-btn").href = directWaLink;

  const transferPendingBanner = document.getElementById("transfer-pending-banner");
  const transferPendingText = document.getElementById("transfer-pending-text");

  if (isTransfer) {
    transferPendingBanner?.classList.remove("hidden");
    if (transferPendingText) {
      transferPendingText.textContent = `Tu pedido ${orderId} está pendiente. Enviá el comprobante por WhatsApp indicando el número ${orderId}.`;
    }
  } else {
    transferPendingBanner?.classList.add("hidden");
  }

  if (!syncedCloud) {
    alert("Aviso: el pedido se guardó localmente, pero no se pudo sincronizar con Supabase. Revisá la conexión o las políticas RLS de amandes_orders_inbox.");
  }

  if (quoteOnly) {
    document.getElementById("done-summary-msg").textContent =
      `Pedido ${orderId} enviado a Amandes Gestión. Se abrió WhatsApp con el mensaje listo para que cotices la decoración de la torta.`;
  } else {
    document.getElementById("done-summary-msg").textContent =
      `Pedido ${orderId} · Retiro el ${dateLabel} en ${selectedShift} · Total ${formatARS(finalTotal)} (${method})${syncedCloud ? " · Enviado a Amandes Gestión" : ""}.`;
  }

  cart = [];
  renderOrderReview();
  document.getElementById("checkout-form")?.classList.add("hidden");
  document.getElementById("checkout-done")?.classList.remove("hidden");

  const shouldOpenWa = quoteOnly || themePresent || isTransfer;
  if (shouldOpenWa) {
    window.open(directWaLink, "_blank", "noopener");
  }
});

renderSectionsList();
renderCatalog();
renderOrderReview();
updateViewVisibility();
syncPricesFromSupabase();
