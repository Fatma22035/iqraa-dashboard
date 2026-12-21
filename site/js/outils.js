// Outils partagés : chargement des tables, formats de nombres, normalisation arabe, couleurs.
export const html = htm.bind(React.createElement);

// ------------------------------------------------------------------ charte
export const C = {
  petrole: "#284a5d", sarcelle: "#084858", bleuClair: "#bfd7e3", alerte: "#b91c1c",
  texte: "#020817", texte2: "#64748b", bordure: "#e2e8f0", fond: "#f8fafc",
  sequentiel: ["#eef4f7", "#bfd7e3", "#6f9bb3", "#284a5d", "#0f2a38"]
};
// Familles : la même couleur partout (palette vérifiée pour les daltoniens)
export const FAMILLES = {
  "أدب": "#285e8c", "علوم شرعية": "#3a9a7e", "علوم إنسانية واجتماعية": "#c27c2c",
  "تنمية بشرية": "#a63d50", "كتب بلغات أجنبية": "#8e78bf", "مراجع ومتنوعات": "#8a96a3"
};
export const couleurFamille = f => FAMILLES[f] ?? "#8a96a3";

// ------------------------------------------------------------------ nombres
// Chiffres 0-9, milliers séparés par une espace fine insécable (U+202F) : elle reste collée
// au nombre et n'inverse pas les groupes de chiffres dans un texte de droite à gauche.
const ESP = "\u202F";
export const ent = n => (n == null || isNaN(n)) ? "–" : d3.format(",d")(Math.round(n)).replace(/,/g, ESP);
export const dec = (x, d = 1) => (x == null || isNaN(x)) ? "–" : x.toFixed(d).replace(".", ",");
// Les pourcentages et les signes sont isolés (U+2066…U+2069) pour rester « 23% » et « +3,5 » dans un texte arabe
export const pct = (p, d = 1) => (p == null || isNaN(p)) ? "–" : "\u2066" + dec(p * 100, d) + "%\u2069";
export const signe = (x, d = 1) => "\u2066" + (x > 0 ? "+" : x < 0 ? "−" : "") + dec(Math.abs(x), d) + "\u2069";

// Accord du nom après un nombre (arabe) : 1 كتاب، 2 كتابان، 3-10 كتب، 11+ كتابا
export function nb(n, [un, deux, pluriel, accusatif]) {
  const k = Math.round(n) % 100;
  if (n === 1) return un;
  if (n === 2) return deux;
  if (k >= 3 && k <= 10) return `${ent(n)} ${pluriel}`;
  return `${ent(n)} ${accusatif}`;
}
export const MOTS = {
  livre: ["كتاب واحد", "كتابان", "كتب", "كتابا"],
  pret: ["إعارة واحدة", "إعارتان", "إعارات", "إعارة"],
  titre: ["عنوان واحد", "عنوانان", "عناوين", "عنوانا"],
  fiche: ["بطاقة واحدة", "بطاقتان", "بطاقات", "بطاقة"],
  jour: ["يوم واحد", "يومان", "أيام", "يوما"],
  serie: ["سلسلة واحدة", "سلسلتان", "سلاسل", "سلسلة"],
  volume: ["مجلد واحد", "مجلدان", "مجلدات", "مجلدا"],
  exemplaire: ["نسخة واحدة", "نسختان", "نسخ", "نسخة"],
  resultat: ["نتيجة واحدة", "نتيجتان", "نتائج", "نتيجة"],
  categorie: ["قسم واحد", "قسمان", "أقسام", "قسما"]
};

// ------------------------------------------------------------------ normalisation (copie de normaliser() de prep.py)
const TASHKIL = /[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g;
export function normaliser(texte) {
  let s = String(texte ?? "").normalize("NFKC");
  s = s.replace(TASHKIL, "");
  s = s.replace(/[أإآٱ]/g, "ا");
  s = s.replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  s = s.replace(/[^\p{L}\p{N}_\s]/gu, " ");          // = [^\w\s] de Python (Unicode)
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}
// Mêmes cas que prep.py : vérifiés au chargement, résultat dans la console.
export function testerNormaliser() {
  const cas = [
    ["أجاثا كريستى", "اجاثا كريستي"], ["مُكتَبَة", "مكتبه"], ["إبراهيم الفقي", "ابراهيم الفقي"],
    ["مسؤول", "مسوول"], ["القرآن", "القران"], ["  دوستويفسكي.  ", "دوستويفسكي"]
  ];
  const ko = cas.filter(([a, b]) => normaliser(a) !== b);
  console[ko.length ? "error" : "log"](`normaliser() : ${cas.length - ko.length}/${cas.length} cas OK`, ko);
  return ko.length === 0;
}

// ------------------------------------------------------------------ chargement des tables
// Tout est lu en TEXTE (une cote comme 840.10 ne doit jamais devenir 840.1),
// puis seules les colonnes numériques connues sont converties.
const NUM = {
  chiffres_cles: [],
  categories_usage: ["livres", "prets", "prets_2024", "prets_2025", "prets_2026", "titres", "auteurs", "a_verifier", "part_arabe",
    "prets_par_livre", "part_fonds", "part_prets", "ecart_points", "prets_mois_2024", "prets_mois_2025", "prets_mois_2026", "pct_a_verifier"],
  familles: ["livres", "prets", "part_fonds", "part_prets", "prets_par_livre"],
  langues: ["livres", "part"],
  auteurs_top: ["exemplaires", "titres"],
  prets_mois: ["prets", "annee", "mois_num", "moyenne_3_mois"],
  prets_jour: ["prets", "annee"],
  prets_jour_semaine: ["prets", "jours", "jours_avec_pret", "moyenne_par_jour_avec_pret", "ordre"],
  durees: ["jours", "prets"],
  durees_tranches: ["prets", "part"],
  exemplaires: ["exemplaires"],
  exemplaires_distribution: ["titres"],
  series: ["nb_presents", "dernier", "nb_manquants"],
  catalogue: ["exemplaires_du_titre"],
  anomalies: [],
  anomalies_par_categorie: null,          // toutes les colonnes sauf categorie_ar
  journal_nettoyage: []
};
const BOOL = { prets_mois: ["mois_incomplet"], prets_jour: ["jour_sans_pret"], series: ["complete"], catalogue: ["a_verifier"] };

export async function chargerTables() {
  const noms = Object.keys(NUM);
  const tables = await Promise.all(noms.map(n => d3.text(`data/${n}.csv`).then(t => d3.csvParse(t))));
  const T = {};
  noms.forEach((nom, i) => {
    const t = tables[i];
    const cols = NUM[nom] ?? t.columns.filter(c => c !== "categorie_ar");
    for (const r of t) {
      for (const c of cols) r[c] = r[c] === "" ? null : +r[c];
      for (const c of BOOL[nom] ?? []) r[c] = r[c] === "True" || r[c] === "true";
    }
    T[nom] = t;
  });
  // Chiffres clés : un dictionnaire indicateur -> {valeur, libelle_ar}
  T.cles = Object.fromEntries(T.chiffres_cles.map(r => [r.indicateur, {
    valeur: r.indicateur === "date_donnees" ? r.valeur : +r.valeur, libelle: r.libelle_ar }]));
  // Recherche : titre et auteur normalisés une fois pour toutes
  for (const r of T.catalogue) r._auteur = normaliser(r.author + " " + r.auteur_reference);
  return T;
}

// Export CSV (avec BOM pour qu'Excel affiche l'arabe correctement)
export function exporterCSV(lignes, colonnes, nomFichier) {
  const csv = d3.csvFormat(lignes, colonnes);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: nomFichier });
  document.body.appendChild(a); a.click(); a.remove();
}

// Largeur réelle d'un conteneur (les graphiques se redessinent à la bonne taille, téléphone compris)
export function useLargeur(defaut = 600, min = 240) {
  const ref = React.useRef(null);
  const [l, setL] = React.useState(defaut);
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(e => setL(Math.max(min, Math.floor(e[0].contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, l];
}
