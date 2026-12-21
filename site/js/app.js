// Composant parent : il charge les tables et tient TOUT l'état partagé.
// Les pages lisent `etat` et le changent avec `maj` ; elles ne se parlent jamais entre elles.
import { html, chargerTables, testerNormaliser, C } from "./outils.js";
import { InfoContexte } from "./graphiques.js";
import { Synthese, Fonds, Usage, Temps, Rayons, Catalogue, Qualite } from "./pages.js";

const PAGES = [
  { id: "synthese", nom: "الملخص", C: Synthese },
  { id: "fonds", nom: "الرصيد", C: Fonds },
  { id: "usage", nom: "الاستخدام", C: Usage },
  { id: "temps", nom: "الإعارات عبر الزمن", C: Temps },
  { id: "rayons", nom: "الرفوف", C: Rayons },
  { id: "catalogue", nom: "الفهرس", C: Catalogue },
  { id: "qualite", nom: "الجودة", C: Qualite }
];
const pageDepuisAdresse = () => PAGES.some(p => p.id === location.hash.slice(1)) ? location.hash.slice(1) : "synthese";

function App() {
  const [T, setT] = React.useState(null);
  const [erreur, setErreur] = React.useState(null);
  const [etat, setEtat] = React.useState({
    page: pageDepuisAdresse(), famille: null, categorie: null, langue: null, saisie: "", saisieAuteur: "", survol: null
  });
  const [info, setInfo] = React.useState(null);
  const maj = React.useCallback(m => setEtat(e => ({ ...e, ...m })), []);

  React.useEffect(() => {
    testerNormaliser();
    chargerTables().then(setT).catch(e => { console.error(e); setErreur(String(e)); });
    const surHash = () => maj({ page: pageDepuisAdresse() });
    window.addEventListener("hashchange", surHash);
    return () => window.removeEventListener("hashchange", surHash);
  }, []);
  React.useEffect(() => { if (location.hash.slice(1) !== etat.page) history.replaceState(null, "", "#" + etat.page); window.scrollTo(0, 0); }, [etat.page]);

  const infoCtx = React.useMemo(() => ({
    montrer: (e, contenu) => setInfo({ x: e.clientX, y: e.clientY, contenu }),
    cacher: () => setInfo(null)
  }), []);

  const Page = PAGES.find(p => p.id === etat.page).C;
  const filtres = [
    etat.famille && { t: `العائلة: ${etat.famille}`, f: { famille: null } },
    etat.categorie && { t: `القسم: ${etat.categorie}`, f: { categorie: null } },
    etat.langue && { t: `اللغة: ${T?.langues.find(l => l.langue === etat.langue)?.langue_ar}`, f: { langue: null } }
  ].filter(Boolean);

  return html`<${InfoContexte.Provider} value=${infoCtx}>
    <header class="entete">
      <div class="entete-haut">
        <${Logo} />
        <span class="entete-titre">لوحة متابعة المكتبة</span>
      </div>
      <nav class="menu" aria-label="صفحات اللوحة">
        ${PAGES.map(p => html`<button key=${p.id} aria-current=${etat.page === p.id ? "page" : null}
          onClick=${() => { maj({ page: p.id }); setInfo(null); }}>${p.nom}</button>`)}
      </nav>
    </header>
    <main>
      ${filtres.length && etat.page !== "synthese" && etat.page !== "temps" ? html`<div class="filtres">
        <span>التصفية النشطة في كل الصفحات:</span>
        ${filtres.map(f => html`<button key=${f.t} class="pastille" onClick=${() => maj(f.f)} title="إزالة">${f.t} ✕</button>`)}
      </div>` : null}
      ${erreur ? html`<p class="erreur">تعذر تحميل البيانات (مجلد data). ${erreur}</p>`
        : !T ? html`<p class="chargement">جار التحميل…</p>`
        : html`<${Page} T=${T} etat=${etat} maj=${maj} />`}
    </main>
    <footer>
      المصدر: مكتبة اقرأ معي، نواكشوط · تاريخ البيانات: 17 أكتوبر 2026 · الرخصة: CC BY 4.0 ·
      الحدود: لا معلومات عن المستعيرين، والإعارات معروفة حسب القسم لا حسب العنوان، وسنة 2026 غير مكتملة.
      <br />Source : bibliothèque Iqraa Ma3i, Nouakchott · données au 17 octobre 2026 · licence CC BY 4.0 · réalisation : Vatma (TP 6, Master DEML, SupNum).
    </footer>
    ${info ? html`<div class="infobulle" style=${{
      top: Math.min(info.y + 14, window.innerHeight - 120) + "px",
      left: Math.max(8, Math.min(info.x - 150, window.innerWidth - 310)) + "px" }}
      dangerouslySetInnerHTML=${{ __html: info.contenu }} />` : null}
  <//>`;
}

// Logo : copie locale d'abord (img/logo.png), sinon l'adresse du site, sinon le nom en texte
function Logo() {
  const sources = ["img/logo.png", "https://iqraama3i.org/logo.png"];
  const [i, setI] = React.useState(0);
  return i < sources.length
    ? html`<a href="https://iqraama3i.org" title="اقرأ معي"><img class="logo" src=${sources[i]} alt="مكتبة اقرأ معي" onError=${() => setI(i + 1)} /></a>`
    : html`<a href="https://iqraama3i.org" class="logo-texte" style=${{ textDecoration: "none", color: C.sarcelle }}>اقرأ معي</a>`;
}

ReactDOM.createRoot(document.getElementById("app")).render(html`<${App} />`);
