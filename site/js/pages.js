// Les 7 pages. Chaque page LIT l'état (etat) et le modifie seulement par maj() : les vues ne se parlent jamais.
// Tous les chiffres des titres sont calculés à partir des tables : ils restent justes après une mise à jour.
import { html, C, ent, dec, pct, signe, nb, MOTS, couleurFamille, FAMILLES, normaliser, exporterCSV, useLargeur } from "./outils.js";
import { BarresH, ColonnesTemps, Sparkline, Legende, InfoContexte, T as Tx, N } from "./graphiques.js";

const Carte = ({ titre, sous, children, cls = "l12", note, noteAlerte }) => html`
  <section class=${"carte " + cls}>
    <h2>${titre}</h2>${sous ? html`<p class="sous">${sous}</p>` : null}
    ${children}
    ${note ? html`<p class=${"note" + (noteAlerte ? " alerte" : "")}>${note}</p>` : null}
  </section>`;

// Une catégorie est-elle « active » selon l'état ? true = sélectionnée, false = estompée, null = pas de filtre
const actifCat = etat => d => etat.categorie ? d.categorie_ar === etat.categorie
  : etat.famille ? d.famille_ar === etat.famille : null;
const basculer = (etat, maj, cat) => maj({ categorie: etat.categorie === cat ? null : cat });

const DATE_AR = "17 أكتوبر 2026";
const NOMS_MOIS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const moisAr = m => `${NOMS_MOIS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;

// =====================================================================================
// Page 1 · الملخص · Synthèse
// =====================================================================================
export function Synthese({ T }) {
  const k = T.cles, cu = T.categories_usage;
  const m24 = k.prets_mois_2024.valeur, m25 = k.prets_mois_2025.valeur, m26 = k.prets_mois_2026.valeur;
  const evol = (m26 - m25) / m25;
  const top = d3.greatest(cu, d => d.prets);
  const fiches = k.fiches_a_verifier.valeur, ex = k.exemplaires.valeur;
  const unEx = T.exemplaires_distribution.find(d => d.exemplaires === "1");
  const motifs = d3.rollups(T.anomalies, v => v.length, d => d.motif_ar).sort((a, b) => b[1] - a[1]);
  const auteur = T.auteurs_top[0];
  const moy = k.prets_par_livre.valeur;
  const renforcer = cu.filter(d => d.prets_par_livre >= moy).sort((a, b) => b.prets_par_livre - a.prets_par_livre)[0];

  const tuiles = [
    { principale: true, valeur: dec(m26), libelle: "إعارة شهريا في 2026",
      contexte: html`<span class="fleche-haut">${evol >= 0 ? "▲" : "▼"} ${pct(evol, 0).replace("\u2066", "\u2066" + (evol >= 0 ? "+" : ""))}</span> مقابل ${dec(m25)} في 2025 (حتى ${DATE_AR})` },
    { valeur: ent(k.prets_total_mois.valeur), libelle: "إعارة منذ يناير 2024", contexte: `حتى ${DATE_AR}، أي ${dec(k.prets_par_livre.valeur, 2)} إعارة لكل كتاب` },
    { valeur: ent(ex), libelle: "نسخة في الرفوف", contexte: `موزعة على ${ent(k.categories.valeur)} قسما، ${pct(k.part_arabe.valeur, 0)} منها بالعربية` },
    { valeur: ent(k.titres.valeur), libelle: "عنوان", contexte: `${ent(unEx?.titres)} منها بنسخة واحدة فقط` },
    { valeur: ent(k.auteurs.valeur), libelle: "مؤلف", contexte: `أكثرهم حضورا: ${auteur.auteur_reference} (${nb(auteur.titres, MOTS.titre)})` },
    { alerte: true, valeur: ent(fiches), libelle: "بطاقة تحتاج مراجعة", contexte: `${pct(fiches / ex)} من الفهرس، أغلبها: ${motifs[0]?.[0] ?? "–"}` }
  ];
  return html`
    <h1>قسم «${top.categorie_ar}» يشغل ${pct(top.part_fonds, 0)} من الرفوف ويصنع ${pct(top.part_prets, 0)} من الإعارات</h1>
    <p class="chapeau">ماذا تحتوي المكتبة، وكيف تُستعمل؟ بيانات مكتبة اقرأ معي حتى ${DATE_AR}.</p>
    <div class="grille">
      <div class="l12 tuiles">
        ${tuiles.map((t, i) => html`<div key=${i} class=${"tuile" + (t.principale ? " principale" : "") + (t.alerte ? " alerte" : "")}>
          <div class="valeur">${t.valeur}</div><div class="libelle">${t.libelle}</div><div class="contexte">${t.contexte}</div></div>`)}
      </div>
      <${Carte} cls="l7" titre="ثلاث خلاصات">
        <ol class="conclusions">
          <li>قسم <b>«${top.categorie_ar}»</b> ${pct(top.part_fonds)} من الرصيد لكنها ${pct(top.part_prets)} من الإعارات: إعارة من كل اثنتين تقريبا.</li>
          <li>الإعارات تعود إلى الارتفاع: <b>${dec(m26)}</b> إعارة شهريا في 2026 مقابل ${dec(m25)} في 2025، دون مستوى 2024 (${dec(m24)}).</li>
          <li>القسم الأولى بالتعزيز: <b>${renforcer.categorie_ar}</b> (${dec(renforcer.prets_par_livre, 2)} إعارة لكل كتاب مقابل متوسط ${dec(moy, 2)}، و${nb(renforcer.livres, MOTS.livre)} فقط).</li>
        </ol>
      <//>
      <${Carte} cls="l5" titre="الإعارات الشهرية منذ يناير 2024" sous="الشهر الأخير (أكتوبر 2026) غير مكتمل: الخط الأحمر المتقطع">
        <${Sparkline} donnees=${T.prets_mois} valeur=${d => d.prets} incomplet=${d => d.mois_incomplet} />
        <p class="note">أعلى شهر: ${moisAr(d3.greatest(T.prets_mois, d => d.prets).mois)} (${ent(d3.max(T.prets_mois, d => d.prets))} إعارة).</p>
      <//>
      <${Carte} cls="l12" titre="ما لا تقوله هذه البيانات">
        <ul class="conclusions">
          <li>لا توجد أي معلومة عن المستعيرين (العمر، الجنس، عدد القراء).</li>
          <li>الإعارات معروفة <b>حسب القسم</b> فقط، لا حسب العنوان: لا يمكن معرفة أكثر الكتب إعارة.</li>
          <li>سنة 2026 تتوقف عند ${DATE_AR}: نقارن السنوات بالمتوسط الشهري، لا بالمجموع.</li>
          <li>ثلاثة مجاميع مختلفة للإعارات: ${ent(k.prets_total_mois.valeur)} حسب الأشهر والأيام (المرجع)، ${ent(k.prets_total_categories.valeur)} حسب الأقسام (إعارات لم تُربط بقسم)، و${ent(d3.sum(T.durees, d => d.prets))} حسب المدة (الكتب التي لم تُرجع بعد ليست لها مدة).</li>
        </ul>
      <//>
    </div>`;
}

// =====================================================================================
// Page 2 · الرصيد · Le fonds
// =====================================================================================
export function Fonds({ T, etat, maj }) {
  const cu = [...T.categories_usage].sort((a, b) => b.livres - a.livres);
  const total = d3.sum(cu, d => d.livres);
  const fam = [...T.familles].sort((a, b) => b.livres - a.livres);
  const lg = T.langues, au = T.auteurs_top.slice(0, 15);
  const actif = actifCat(etat);
  return html`
    <h1>قسم «${cu[0].categorie_ar}» وحده ${pct(cu[0].livres / total, 0)} من الرصيد، والعربية ${pct(lg[0].part, 0)} منه</h1>
    <p class="chapeau">من أي شيء يتكون الرصيد؟ انقر على قسم أو عائلة لتحديده في كل الصفحات.</p>
    <div class="grille">
      <${Carte} cls="l7" titre=${`${cu[0].categorie_ar}: ${nb(cu[0].livres, MOTS.livre)} من ${ent(total)}، أي أكثر من ${ent(Math.floor(cu[0].livres / cu[1].livres))} أضعاف القسم الثاني`}
          sous="عدد الكتب حسب القسم (28 قسما)، اللون حسب العائلة"
          note=${total !== T.catalogue.length ? `مجموع الأقسام (${ent(total)}) يأتي من جدول الأقسام، والفهرس يضم ${ent(T.catalogue.length)} نسخة: الفرق (${ent(Math.abs(T.catalogue.length - total))}) يحتاج تحققا (أرقام تصنيف مكررة أو كتب لم تُحتسب في جدول الأقسام).` : null}>
        <${LegendeFamilles} etat=${etat} maj=${maj} />
        <${BarresH} donnees=${cu} cle=${d => d.categorie_ar} libelle=${d => d.categorie_ar} valeur=${d => d.livres}
          couleur=${d => couleurFamille(d.famille_ar)} actif=${actif} onClick=${d => basculer(etat, maj, d.categorie_ar)}
          info=${d => `${d.categorie_ar} (${d.famille_ar})<br>${ent(d.livres)} كتابا · ${ent(d.titres)} عنوانا · ${pct(d.part_fonds)} من الرصيد`}
          largeurLibelle=${170} hauteur=${21} />
      <//>
      <div class="l5" style=${{ display: "grid", gap: "16px", alignContent: "start" }}>
        <${Carte} titre=${`${fam[0].famille_ar} ${pct(fam[0].part_fonds, 0)} من الرصيد، و${fam[1].famille_ar} ${pct(fam[1].part_fonds, 0)}`} sous="الرصيد حسب العائلات الست">
          <${BarresH} donnees=${fam} cle=${d => d.famille_ar} libelle=${d => d.famille_ar} valeur=${d => d.livres}
            couleur=${d => couleurFamille(d.famille_ar)} format=${v => `${ent(v)} (${pct(v / total, 0)})`}
            actif=${d => etat.famille ? d.famille_ar === etat.famille : null}
            onClick=${d => maj({ famille: etat.famille === d.famille_ar ? null : d.famille_ar, categorie: null })}
            largeurLibelle=${160} />
        <//>
        <${Carte} titre=${`${pct(lg[0].part, 1)} من الكتب بالعربية`} sous="لغات الرصيد (حسب حروف العنوان وقسم الكتاب)">
          <${BarresH} donnees=${lg} cle=${d => d.langue} libelle=${d => d.langue_ar} valeur=${d => d.livres}
            couleur=${(d) => d === lg[0] ? C.petrole : C.bleuClair} format=${v => `${ent(v)} (${pct(v / d3.sum(lg, d => d.livres))})`}
            actif=${d => etat.langue ? d.langue === etat.langue : null}
            onClick=${d => maj({ langue: etat.langue === d.langue ? null : d.langue })} largeurLibelle=${130} />
        <//>
      </div>
      <${Carte} cls="l12" titre=${`${au[0].auteur_reference} أكثر المؤلفين حضورا بـ${nb(au[0].titres, MOTS.titre)}`}
          sous="المؤلفون الخمسة عشر الأكثر حضورا (عدد العناوين)" note="تم جمع الصيغ المختلفة لكتابة اسم المؤلف نفسه (مثل: أجاثا كريستي / أغاثا كريسي). مرّر الفأرة على المؤلف لرؤيتها.">
        <${BarresH} donnees=${au} cle=${d => d.auteur_reference} libelle=${d => d.auteur_reference} valeur=${d => d.titres}
          couleur=${(d) => d === au[0] ? C.petrole : C.bleuClair}
          format=${v => ent(v)} info=${d => `<b>${d.auteur_reference}</b><br>${ent(d.titres)} عنوانا · ${ent(d.exemplaires)} نسخة<br>القسم الرئيسي: ${d.categorie_principale}<br>الصيغ: ${d.ecritures}`}
          largeurLibelle=${200} />
      <//>
    </div>`;
}

function LegendeFamilles({ etat, maj }) {
  return html`<div class="legende">${Object.entries(FAMILLES).map(([f, c]) => html`
    <button key=${f} aria-pressed=${etat.famille === f} onClick=${() => maj({ famille: etat.famille === f ? null : f, categorie: null })}>
      <i style=${{ background: c }}></i>${f}</button>`)}</div>`;
}

// =====================================================================================
// Page 3 · الاستخدام · Fonds et usage
// =====================================================================================
export function Usage({ T, etat, maj }) {
  const cu = T.categories_usage, moy = T.cles.prets_par_livre.valeur;
  const actif = actifCat(etat);
  const parEcart = [...cu].sort((a, b) => b.ecart_points - a.ecart_points);
  const parRotation = [...cu].sort((a, b) => b.prets_par_livre - a.prets_par_livre);
  const top8 = [...cu].sort((a, b) => b.prets - a.prets).slice(0, 8);
  const hausse = top8.filter(d => d.prets_mois_2026 > d.prets_mois_2025).length;
  const renforcer = cu.filter(d => d.prets_par_livre >= moy).sort((a, b) => b.prets_par_livre - a.prets_par_livre).slice(0, 3);
  const reevaluer = cu.filter(d => d.quadrant === "à réévaluer").sort((a, b) => a.prets_par_livre - b.prets_par_livre).slice(0, 3);
  const q = d3.groups(cu, d => d.quadrant_ar);
  const nbRenf = cu.filter(d => d.quadrant === "à renforcer");
  return html`
    <h1>قسم «${parEcart[0].categorie_ar}»: ${pct(parEcart[0].part_fonds, 0)} من الرصيد و${pct(parEcart[0].part_prets, 0)} من الإعارات</h1>
    <p class="chapeau">أين نشتري، وأي الكتب نطلبها هبةً؟ الإعارات معروفة حسب القسم فقط.</p>
    <div class="grille">
      <${Carte} cls="l12" titre="توصيات للشراء وطلب الهبات">
        <div class="recos">
          <div><h3 style=${{ color: C.petrole }}>أقسام تستحق التعزيز</h3><ol>
            ${renforcer.map(d => html`<li key=${d.categorie_ar}><b>${d.categorie_ar}</b>: ${dec(d.prets_par_livre, 2)} إعارة لكل كتاب (المتوسط ${dec(moy, 2)})، ${nb(d.livres, MOTS.livre)} في الرفوف.</li>`)}
          </ol></div>
          <div><h3 style=${{ color: C.petrole }}>أقسام تحتاج مراجعة قبل أي شراء</h3><ol>
            ${reevaluer.map(d => html`<li key=${d.categorie_ar}><b>${d.categorie_ar}</b>: ${nb(d.livres, MOTS.livre)} و${dec(d.prets_par_livre, 2)} إعارة فقط لكل كتاب (${pct(d.part_fonds)} من الرصيد، ${pct(d.part_prets)} من الإعارات).</li>`)}
          </ol></div>
        </div>
        <p class="note">القاعدة: «تعزيز» = أعلى الأقسام في الإعارة لكل كتاب (فوق المتوسط). «مراجعة» = 100 كتاب أو أكثر وإعارة أقل من المتوسط. المراجعة لا تعني التخلص من الكتب: قد تكون كتبا مرجعية تُقرأ داخل المكتبة.</p>
      <//>
      <${Carte} cls="l12" titre=${`مصفوفة القرار: ${nbRenf.map(d => d.categorie_ar).join(" و") || "لا قسم"} ${nbRenf.length > 1 ? "تستحقان" : "يستحق"} التعزيز`}
          sous=${`أفقيا: عدد الكتب في الرفوف (سلم لوغاريتمي) · عموديا: الإعارات لكل كتاب · الخطان: 100 كتاب و${dec(moy, 2)} إعارة لكل كتاب (متوسط المكتبة)`}>
        <${Legende} items=${Object.entries(FAMILLES).map(([f, c]) => ({ texte: f, couleur: c }))} />
        <${Matrice} cu=${cu} moy=${moy} etat=${etat} maj=${maj} />
        <p class="note">على الهاتف: الأقسام الصغيرة قليلة الإعارة لا تحمل اسما، انقر على النقطة لرؤية اسمها (أو انظر الترتيب أسفله).</p>
      <//>
      <${Carte} cls="l6" titre=${`«${parEcart[0].categorie_ar}» تُعار أكثر بكثير من حجمها في الرفوف (${signe(parEcart[0].ecart_points)} نقطة)`}
          sous="نصيب كل قسم من الرصيد ومن الإعارات، مرتبة حسب الفرق">
        <${Legende} items=${[{ texte: "نصيب الرصيد", couleur: "#fff", bord: `2px solid ${C.petrole}` }, { texte: "نصيب الإعارات", couleur: C.petrole }]} />
        <${Halteres} donnees=${parEcart} actif=${actif} onClick=${d => basculer(etat, maj, d.categorie_ar)} />
      <//>
      <${Carte} cls="l6" titre=${`قسم «${parRotation[0].categorie_ar}» الأكثر إعارة لكل كتاب (${dec(parRotation[0].prets_par_livre, 2)})، والمتوسط ${dec(moy, 2)}`}
          sous="الإعارات لكل كتاب في الرفوف (يناير 2024 – أكتوبر 2026)">
        <${BarresH} donnees=${parRotation} cle=${d => d.categorie_ar} libelle=${d => d.categorie_ar} valeur=${d => d.prets_par_livre}
          format=${v => dec(v, 2)} couleur=${d => d === parRotation[0] ? C.petrole : C.bleuClair} actif=${actif}
          onClick=${d => basculer(etat, maj, d.categorie_ar)} reference=${{ valeur: moy, libelle: `متوسط المكتبة ${dec(moy, 2)}` }}
          info=${d => `${d.categorie_ar}<br>${ent(d.prets)} إعارة ÷ ${ent(d.livres)} كتابا = ${dec(d.prets_par_livre, 2)}`}
          largeurLibelle=${170} hauteur=${21} />
      <//>
      <${Carte} cls="l12" titre=${`${hausse} من الأقسام الثمانية الأكثر إعارة ارتفعت إعاراتها الشهرية في 2026 مقارنة بـ2025`}
          sous="متوسط الإعارات الشهرية 2024 ← 2025 ← 2026 (2026 حتى 17 أكتوبر: نقارن المتوسط الشهري لا المجموع). مقياس مستقل لكل قسم.">
        <div class="multiples">${top8.map(d => html`<${Pente} key=${d.categorie_ar} d=${d} actif=${actif(d)} onClick=${() => basculer(etat, maj, d.categorie_ar)} />`)}</div>
      <//>
    </div>`;
}

function Matrice({ cu, moy, etat, maj }) {
  const [ref, w] = useLargeur();
  const { montrer, cacher } = React.useContext(InfoContexte);
  const h = Math.max(420, Math.min(520, w * 0.6)), m = { h: 20, b: 40, g: 44, d: 16 };
  const etroit = w < 600;   // téléphone : seuls les points hors du coin « petit et peu prêté » sont étiquetés
  const x = d3.scaleLog().domain([15, 1400]).range([m.g, w - m.d]);
  const y = d3.scaleLinear().domain([0, Math.max(1.6, d3.max(cu, d => d.prets_par_livre) * 1.08)]).range([h - m.b, m.h]);
  const r = d3.scaleSqrt().domain([0, d3.max(cu, d => d.prets)]).range([3, 16]);
  const actif = actifCat(etat);
  // Étiquettes : on évite les chevauchements en décalant vers le bas
  const places = [];
  const etiq = [...cu].sort((a, b) => b.prets - a.prets).filter(d => !etroit || d.quadrant !== "niche" || d.categorie_ar === etat.categorie).map(d => {
    let lx = x(d.livres) + r(d.prets) + 3, ly = y(d.prets_par_livre) + 4, larg = d.categorie_ar.length * 6.2;
    if (lx + larg > w - 4) lx = x(d.livres) - r(d.prets) - 3 - larg;
    lx = Math.max(2, Math.min(lx, w - larg - 2));
    for (let i = 0; i < 8 && places.some(p => Math.abs(p.y - ly) < 12 && lx < p.x + p.l && lx + larg > p.x); i++) ly += 12;
    places.push({ x: lx, y: ly, l: larg });
    return { d, lx, ly, larg };
  });
  const quad = [
    { t: "يستحق التعزيز", x: x(15) + 6, y: m.h + 14, a: "start" }, { t: "ركيزة", x: w - m.d - 4, y: m.h + 14, a: "end" },
    { t: "قسم صغير قليل الإعارة", x: x(15) + 6, y: h - m.b - 8, a: "start" }, { t: "يحتاج مراجعة", x: w - m.d - 4, y: h - m.b - 8, a: "end" }
  ];
  return html`<div class="graphe" ref=${ref}><svg width=${w} height=${h} role="img">
    <rect x=${m.g} y=${m.h} width=${x(100) - m.g} height=${y(moy) - m.h} fill="#f3f7f9" />
    <rect x=${x(100)} y=${y(moy)} width=${w - m.d - x(100)} height=${h - m.b - y(moy)} fill="#f3f7f9" />
    ${quad.map(q => html`<text key=${q.t} x=${q.x} y=${q.y} direction="ltr" text-anchor=${q.a} style=${{ fontWeight: 700, fill: C.texte2 }}>${q.t}</text>`)}
    <g class="axe">
      ${[20, 50, 100, 200, 500, 1000].map(t => html`<g key=${t}><line x1=${x(t)} x2=${x(t)} y1=${h - m.b} y2=${h - m.b + 4} />
        <${N} x=${x(t)} y=${h - m.b + 17} ancre="middle" cls="petit">${ent(t)}<//></g>`)}
      ${y.ticks(5).map(t => html`<${N} key=${t} x=${m.g - 6} y=${y(t) + 4} cls="petit">${dec(t, 1)}<//>`)}
      <line x1=${m.g} x2=${w - m.d} y1=${h - m.b} y2=${h - m.b} />
      <${Tx} x=${(m.g + w) / 2} y=${h - 4} ancre="middle" cls="petit">عدد الكتب في الرفوف ←<//>
    </g>
    <line x1=${x(100)} x2=${x(100)} y1=${m.h} y2=${h - m.b} stroke=${C.texte} stroke-dasharray="4 3" />
    <line x1=${m.g} x2=${w - m.d} y1=${y(moy)} y2=${y(moy)} stroke=${C.texte} stroke-dasharray="4 3" />
    <${Tx} x=${w - m.d - 4} y=${y(moy) - 5} cls="petit" ancre="start">${`المتوسط ${dec(moy, 2)}`}<//>
    ${cu.map(d => html`<circle key=${d.categorie_ar} cx=${x(d.livres)} cy=${y(d.prets_par_livre)} r=${r(d.prets)}
        fill=${couleurFamille(d.famille_ar)} fill-opacity=${actif(d) === false ? 0.15 : 0.85} stroke=${actif(d) ? C.texte : "#fff"} stroke-width=${actif(d) ? 2 : 1}
        class="cliquable" onClick=${e => { basculer(etat, maj, d.categorie_ar); montrer(e, `<b>${d.categorie_ar}</b> (${d.quadrant_ar})<br>${ent(d.livres)} كتابا · ${dec(d.prets_par_livre, 2)} لكل كتاب`); }}
        onMouseMove=${e => montrer(e, `<b>${d.categorie_ar}</b> (${d.quadrant_ar})<br>${ent(d.livres)} كتابا · ${ent(d.prets)} إعارة · ${dec(d.prets_par_livre, 2)} لكل كتاب`)} onMouseLeave=${cacher} />`)}
    ${etiq.map(({ d, lx, ly }) => html`<text key=${"e" + d.categorie_ar} x=${lx} y=${ly} direction="ltr" text-anchor="start"
        style=${{ fontSize: "12px", fill: C.texte, opacity: actif(d) === false ? 0.3 : 1, pointerEvents: "none" }}>${d.categorie_ar}</text>`)}
  </svg></div>`;
}

function Halteres({ donnees, actif, onClick }) {
  const [ref, w] = useLargeur();
  const { montrer, cacher } = React.useContext(InfoContexte);
  const lw = Math.min(170, w * 0.42), xr = w - lw - 8, hb = 21;
  const x = d3.scaleLinear().domain([0, d3.max(donnees, d => Math.max(d.part_fonds, d.part_prets))]).range([0, xr - 50]);
  return html`<div class="graphe" ref=${ref}><svg width=${w} height=${donnees.length * hb + 4}>
    ${donnees.map((d, i) => {
      const y = i * hb + hb / 2 + 2, a = actif(d), xf = xr - x(d.part_fonds), xp = xr - x(d.part_prets);
      return html`<g key=${d.categorie_ar} opacity=${a === false ? 0.3 : 1} class="cliquable" onClick=${() => onClick(d)}
          onMouseMove=${e => montrer(e, `${d.categorie_ar}<br>الرصيد ${pct(d.part_fonds)} · الإعارات ${pct(d.part_prets)}<br>الفرق ${signe(d.ecart_points)} نقطة`)} onMouseLeave=${cacher}>
        <rect x="0" y=${y - hb / 2} width=${w} height=${hb} fill="transparent" />
        <${Tx} x=${w} y=${y + 4} poids=${a ? 700 : null}>${d.categorie_ar}<//>
        <line x1=${xf} x2=${xp} y1=${y} y2=${y} stroke=${C.bleuClair} stroke-width="4" />
        <circle cx=${xf} cy=${y} r="4.5" fill="#fff" stroke=${C.petrole} stroke-width="2" />
        <circle cx=${xp} cy=${y} r="4.5" fill=${C.petrole} />
        <${N} x=${Math.min(xf, xp) - 8} y=${y + 4}>${signe(d.ecart_points)}<//>
      </g>`;
    })}
  </svg></div>`;
}

function Pente({ d, actif, onClick }) {
  const [ref, w] = useLargeur(160, 90);
  const h = 110, v = [d.prets_mois_2024, d.prets_mois_2025, d.prets_mois_2026];
  const x = d3.scalePoint().domain([0, 1, 2]).range([w - 24, 24]);                    // 2024 à droite
  const y = d3.scaleLinear().domain([0, d3.max(v) * 1.15 || 1]).range([h - 22, 14]);
  return html`<div class="cliquable" onClick=${onClick} style=${{ opacity: actif === false ? 0.35 : 1, outline: actif ? `2px solid ${C.petrole}` : "none", borderRadius: "6px", padding: "2px" }}>
    <h3>${d.categorie_ar}</h3>
    <div class="graphe" ref=${ref}><svg width=${w} height=${h}>
      <path d=${d3.line().x((_, i) => x(i)).y(y)(v)} fill="none" stroke=${C.petrole} stroke-width="2" />
      ${v.map((val, i) => html`<g key=${i}><circle cx=${x(i)} cy=${y(val)} r="3.5" fill=${i === 2 ? "#fff" : C.petrole} stroke=${C.petrole} stroke-width="2" />
        <${N} x=${x(i)} y=${y(val) - 7} ancre="middle">${dec(val)}<//>
        <${N} x=${x(i)} y=${h - 4} ancre="middle" cls="petit">${2024 + i}<//></g>`)}
    </svg></div></div>`;
}

// =====================================================================================
// Page 4 · الإعارات عبر الزمن · Les prêts dans le temps
// =====================================================================================
export function Temps({ T }) {
  const pm = T.prets_mois, k = T.cles;
  const complets = pm.filter(d => !d.mois_incomplet);
  const record = d3.greatest(complets, d => d.prets), creux = d3.least(complets, d => d.prets);
  const js = [...T.prets_jour_semaine].sort((a, b) => a.ordre - b.ordre);
  const jmax = d3.greatest(js, d => d.moyenne_par_jour_avec_pret), jmin = d3.least(js, d => d.moyenne_par_jour_avec_pret);
  const sansPret = T.prets_jour.filter(d => d.prets === 0).length;
  // Mois le plus faible en moyenne (années complètes seulement)
  const parMois = d3.rollups(pm.filter(d => d.annee < 2026), v => d3.mean(v, d => d.prets), d => d.mois_num).sort((a, b) => a[1] - b[1]);
  const med = k.duree_mediane_jours.valeur, p30 = k.part_plus_30_jours.valeur;
  const du = T.durees, totDu = d3.sum(du, d => d.prets);
  return html`
    <h1>${dec(k.prets_mois_2026.valeur)} إعارة شهريا في 2026 مقابل ${dec(k.prets_mois_2025.valeur)} في 2025: الإقبال يعود دون أن يبلغ مستوى 2024</h1>
    <p class="chapeau">هل ترتفع الإعارات؟ متى نُعير؟ وكم تبقى الكتب خارج المكتبة؟</p>
    <div class="grille">
      <${Carte} cls="l12" titre=${`أعلى شهر ${moisAr(record.mois)} (${ent(record.prets)} إعارة)، وأدناه ${moisAr(creux.mois)} (${ent(creux.prets)})`}
          sous="الإعارات كل شهر، والخط: المتوسط المتحرك على 3 أشهر · الأقدم على اليمين"
          note=${`أكتوبر 2026 غير مكتمل (البيانات حتى 17 أكتوبر): العمود الأحمر لا يعني انخفاضا. المجموع حسب الأشهر = ${ent(k.prets_total_mois.valeur)} إعارة، وهو المرجع.`}>
        <${ColonnesTemps} donnees=${pm} cle=${d => d.mois} valeur=${d => d.prets} ligne=${d => d.moyenne_3_mois}
          couleur=${d => d.mois_incomplet ? C.alerte : (d === record ? C.petrole : C.bleuClair)}
          libelleX=${d => d.mois_num === 1 ? `يناير ${d.annee}` : d.mois_num === 7 ? "يوليو" : ""}
          info=${d => `${moisAr(d.mois)}: ${ent(d.prets)} إعارة${d.mois_incomplet ? " (شهر غير مكتمل)" : ""}<br>متوسط 3 أشهر: ${dec(d.moyenne_3_mois)}`}
          annotations=${[
            { cle: record.mois, valeur: record.prets, texte: `الرقم القياسي: ${ent(record.prets)}`, ancre: "start", decalage: 8 },
            { cle: creux.mois, valeur: creux.prets, texte: `أدنى شهر كامل: ${ent(creux.prets)}` },
            { cle: pm[pm.length - 1].mois, valeur: pm[pm.length - 1].prets, texte: "غير مكتمل", couleur: C.alerte, ancre: "end", decalage: -8 }
          ]} hauteur=${280} />
      <//>
      <${Carte} cls="l6" titre=${`${NOMS_MOIS[parMois[0][0] - 1]} أضعف شهر في المتوسط (${dec(parMois[0][1])} إعارة)`}
          sous="خط لكل سنة، الأشهر من يناير (يمين) إلى ديسمبر (يسار)">
        <${Saisons} pm=${pm} />
      <//>
      <${Carte} cls="l6" titre=${`${jmax.jour_ar} أكثر الأيام إعارة (${dec(jmax.moyenne_par_jour_avec_pret, 2)} في المتوسط) و${jmin.jour_ar} أقلها (${dec(jmin.moyenne_par_jour_avec_pret, 2)})`}
          sous="متوسط الإعارات في الأيام التي سُجلت فيها إعارة واحدة على الأقل، من السبت إلى الجمعة">
        <${BarresH} donnees=${js} cle=${d => d.jour_semaine} libelle=${d => d.jour_ar} valeur=${d => d.moyenne_par_jour_avec_pret}
          format=${v => dec(v, 2)} couleur=${d => d === jmax ? C.petrole : C.bleuClair} largeurLibelle=${90} hauteur=${28}
          info=${d => `${d.jour_ar}: ${ent(d.prets)} إعارة في ${ent(d.jours_avec_pret)} يوما فيه إعارة (من ${ent(d.jours)})`} />
      <//>
      <${Carte} cls="l12" titre=${`${nb(sansPret, MOTS.jour)} بدون أي إعارة من أصل ${ent(T.prets_jour.length)}`}
          sous="التقويم: كل مربع يوم، الأعمدة أسابيع (الأقدم على اليمين)، الصفوف من السبت إلى الجمعة. كلما كان اللون أغمق كانت الإعارات أكثر.">
        <${Calendrier} jours=${T.prets_jour} />
      <//>
      <${Carte} cls="l12" titre=${`نصف الإعارات تعود خلال ${nb(med, MOTS.jour)}، لكن ${pct(p30)} تتجاوز 30 يوما`}
          sous="عدد الإعارات حسب مدتها بالأيام (0 على اليمين). العمودان الداكنان: 7 و14 يوما، مدتا الإعارة المعتادتان."
          note=${`المجموع حسب المدة = ${ent(totDu)} إعارة، أقل من ${ent(k.prets_total_mois.valeur)}: الكتب التي لم تُرجع بعد ليست لها مدة (فرضية).`}>
        <${Durees} du=${du} med=${med} p30=${p30} />
      <//>
    </div>`;
}

function Saisons({ pm }) {
  const [ref, w] = useLargeur();
  const { montrer, cacher } = React.useContext(InfoContexte);
  const h = 250, m = { h: 16, b: 30, g: 70, d: 30 };
  const x = d3.scalePoint().domain(d3.range(1, 13)).range([w - m.d, m.g]);           // يناير à droite
  const y = d3.scaleLinear().domain([0, d3.max(pm, d => d.prets) * 1.1]).nice().range([h - m.b, m.h]);
  const annees = d3.groups(pm, d => d.annee);
  const coul = { 2024: "#9fb7c4", 2025: "#6f9bb3", 2026: C.petrole };
  const ligne = d3.line().x(d => x(d.mois_num)).y(d => y(d.prets));
  return html`<div class="graphe" ref=${ref}><svg width=${w} height=${h}>
    <g class="axe">${y.ticks(4).map(t => html`<g key=${t}><line x1=${m.g} x2=${w - m.d} y1=${y(t)} y2=${y(t)} stroke-dasharray="2 3" />
      <${N} x=${w - 4} y=${y(t) + 4} cls="petit">${ent(t)}<//></g>`)}</g>
    ${d3.range(1, 13).filter(i => i % 2 === 1).map(i => html`<${Tx} key=${i} x=${x(i)} y=${h - 8} ancre="middle" cls="petit">${NOMS_MOIS[i - 1]}<//>`)}
    ${annees.map(([a, v]) => {
      const comp = v.filter(d => !d.mois_incomplet), inc = v.find(d => d.mois_incomplet);
      const dern = comp[comp.length - 1];
      return html`<g key=${a}>
        <path d=${ligne(comp)} fill="none" stroke=${coul[a]} stroke-width=${a === 2026 ? 2.6 : 1.8} />
        ${inc ? html`<path d=${ligne([dern, inc])} fill="none" stroke=${C.alerte} stroke-dasharray="3 3" stroke-width="2" />
          <circle cx=${x(inc.mois_num)} cy=${y(inc.prets)} r="3.5" fill="#fff" stroke=${C.alerte} stroke-width="2" />` : null}
        ${v.map(d => html`<circle key=${d.mois} cx=${x(d.mois_num)} cy=${y(d.prets)} r="6" fill="transparent"
          onMouseMove=${e => montrer(e, `${moisAr(d.mois)}: ${ent(d.prets)} إعارة${d.mois_incomplet ? " (غير مكتمل)" : ""}`)} onMouseLeave=${cacher} />`)}
        <${N} x=${x(dern.mois_num) - 6} y=${y(dern.prets) + 4} couleur=${coul[a]} cls="valeur">${a}<//>
      </g>`;
    })}
  </svg></div>`;
}

function Calendrier({ jours }) {
  const [ref, w] = useLargeur();
  const { montrer, cacher } = React.useContext(InfoContexte);
  const parse = d3.utcParse("%Y-%m-%d");
  const annees = d3.groups(jours, d => d.annee);
  const lw = 44, c = Math.max(5, Math.min(16, Math.floor((w - lw - 6) / 54)));
  const seuils = [1, 3, 5, 8];
  const couleur = v => v === 0 ? "#ffffff" : d3.scaleThreshold().domain(seuils.slice(1)).range(C.sequentiel.slice(1))(v);
  const ordreJour = d => (d.getUTCDay() + 1) % 7;                                   // samedi = 0 … vendredi = 6
  const jourAr = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  const hA = 7 * c + 26;
  return html`<div class="graphe" ref=${ref}>
    <${Legendes} items=${[{ texte: "بدون إعارة", couleur: "#fff", bord: "1px solid #94a3b8" }, { texte: "1–2", couleur: C.sequentiel[1] },
      { texte: "3–4", couleur: C.sequentiel[2] }, { texte: "5–7", couleur: C.sequentiel[3] }, { texte: "8 فأكثر", couleur: C.sequentiel[4] }]} />
    <svg width=${w} height=${annees.length * hA}>
      ${annees.map(([a, v], k) => html`<g key=${a} transform=${`translate(0, ${k * hA})`}>
        <${N} x=${w} y=${12} ancre="end" cls="valeur">${a}<//>
        ${jourAr.map((j, i) => i % 2 === 0 ? html`<${Tx} key=${j} x=${w} y=${18 + i * c + c - 1} cls="petit" taille=${Math.min(12, c + 2) + "px"}>${j}<//>` : null)}
        ${v.map(d => {
          const dt = parse(d.date), sem = d3.utcSaturday.count(d3.utcYear(dt), dt);
          return html`<rect key=${d.date} x=${w - lw - (sem + 1) * c} y=${18 + ordreJour(dt) * c} width=${c - 1} height=${c - 1}
            fill=${couleur(d.prets)} stroke=${d.prets === 0 ? "#94a3b8" : "none"} stroke-width="0.6"
            onMouseMove=${e => montrer(e, `${d.date} (${d.jour_ar}): ${d.prets === 0 ? "بدون إعارة" : ent(d.prets) + " إعارة"}`)} onMouseLeave=${cacher} />`;
        })}
      </g>`)}
    </svg></div>`;
}
const Legendes = ({ items }) => html`<${Legende} items=${items} />`;

function Durees({ du, med, p30 }) {
  const [ref, w] = useLargeur();
  const { montrer, cacher } = React.useContext(InfoContexte);
  const h = 260, m = { h: 30, b: 34, g: 70, d: 36 };
  const x = d3.scaleBand().domain(du.map(d => d.jours)).range([w - m.d, m.g]).padding(0.12);  // 0 jour à droite
  const y = d3.scaleLinear().domain([0, d3.max(du, d => d.prets) * 1.1]).nice().range([h - m.b, m.h]);
  const max = d3.max(du, d => d.jours);
  const pic = j => j === 7 || j === 14;
  return html`<div class="graphe" ref=${ref}><svg width=${w} height=${h}>
    <defs><pattern id="hachure" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="5" height="5" fill=${C.bleuClair} /><line x1="0" y1="0" x2="0" y2="5" stroke=${C.petrole} stroke-width="1.5" /></pattern></defs>
    <rect x=${m.g} y=${m.h} width=${x(30) - m.g} height=${h - m.b - m.h} fill="#f3f7f9" />
    <${Tx} x=${x(30) - 6} y=${m.h + 14} poids="500">${`${pct(p30)} من الإعارات تتجاوز 30 يوما`}<//>
    <g class="axe">${y.ticks(4).map(t => html`<g key=${t}><line x1=${m.g} x2=${w - m.d} y1=${y(t)} y2=${y(t)} stroke-dasharray="2 3" />
      <${N} x=${w - 4} y=${y(t) + 4} cls="petit">${ent(t)}<//></g>`)}</g>
    ${du.map(d => html`<rect key=${d.jours} x=${x(d.jours)} y=${y(d.prets)} width=${x.bandwidth()} height=${y(0) - y(d.prets)}
        fill=${d.jours === max ? "url(#hachure)" : pic(d.jours) ? C.petrole : C.bleuClair}
        onMouseMove=${e => montrer(e, `${d.jours === max ? "91 يوما أو أكثر" : ent(d.jours) + " يوما"}: ${ent(d.prets)} إعارة`)} onMouseLeave=${cacher} />`)}
    ${[0, 7, 14, 30, 60, 90].map(j => x(j) != null ? html`<${N} key=${j} x=${x(j) + x.bandwidth() / 2} y=${h - m.b + 15} ancre="middle" cls="petit">${j}<//>` : null)}
    <${Tx} x=${(m.g + w) / 2} y=${h - 2} ancre="middle" cls="petit">المدة بالأيام<//>
    ${[7, 14].map(j => { const d = du.find(e => e.jours === j); return d ? html`<${N} key=${"p" + j} x=${x(j) + x.bandwidth() / 2} y=${y(d.prets) - 5} ancre="middle">${ent(d.prets)}<//>` : null; })}
    <line x1=${x(med) + x.bandwidth() / 2} x2=${x(med) + x.bandwidth() / 2} y1=${m.h - 6} y2=${h - m.b} stroke=${C.texte} stroke-dasharray="4 3" />
    <${Tx} x=${x(med) + x.bandwidth() / 2 - 4} y=${m.h - 10}>${`الوسيط: ${ent(med)} يوما`}<//>
    <${Tx} x=${x(max) + x.bandwidth()} y=${y(du[du.length - 1].prets) - 6} cls="petit" ancre="start">91 يوما أو أكثر<//>
  </svg></div>`;
}

// =====================================================================================
// Page 5 · الرفوف · Les rayons
// =====================================================================================
export function Rayons({ T, etat, maj }) {
  const [tout, setTout] = React.useState(false);
  const [toutesSeries, setToutesSeries] = React.useState(false);
  const ex3 = T.exemplaires.filter(d => d.exemplaires >= 3).filter(d => !etat.categorie || d.categorie_ar === etat.categorie);
  const dist = T.exemplaires_distribution, totTitres = d3.sum(dist, d => d.titres);
  const series = T.series.filter(d => toutesSeries || !d.complete).filter(d => !etat.categorie || d.categorie_ar === etat.categorie);
  const inc = T.series.filter(d => !d.complete);
  const manq = d3.sum(inc, d => d.nb_manquants);
  const top = T.exemplaires[0];
  const plage = c => { const l = c.split(" "); return l.length > 2 ? `${l[0]} … ${l[l.length - 1]}` : l.join("، "); };
  const affiches = tout ? ex3 : ex3.slice(0, 15);
  return html`
    <h1>${inc.length} ${inc.length > 10 ? "سلسلة ناقصة" : "سلاسل ناقصة"} تنقصها ${nb(manq, MOTS.volume)}، و«${top.titre_oeuvre}» في ${nb(top.exemplaires, MOTS.exemplaire)}</h1>
    <p class="chapeau">ماذا نُخرج من الرفوف، وماذا نُكمل؟${etat.categorie ? ` (القسم المحدد: ${etat.categorie})` : ""}</p>
    <div class="grille">
      <${Carte} cls="l8" titre=${`«${top.titre_oeuvre}» موجود في ${nb(top.exemplaires, MOTS.exemplaire)}: نسخ كثيرة تشغل الرف`}
          sous=${`العناوين التي لها 3 نسخ أو أكثر (${ex3.length})، مع أرقام التصنيف`}>
        <${BarresH} donnees=${affiches} cle=${d => d.titre_oeuvre + d.volume + d.categorie_ar} valeur=${d => d.exemplaires}
          libelle=${d => (d.titre_oeuvre + (d.volume ? " ج" + d.volume : "")).slice(0, 34)}
          couleur=${d => d === ex3[0] && d.exemplaires === top.exemplaires ? C.petrole : C.bleuClair}
          info=${d => `<b>${d.titre_oeuvre}</b> ${d.volume ? "ج" + d.volume : ""}<br>${d.auteur}<br>${d.categorie_ar} · ${d.exemplaires} نسخ<br><span dir="ltr">${d.cotes}</span>`}
          apres=${(d, x, y) => html`<text x=${x - 26} y=${y} direction="ltr" text-anchor="end" class="petit">${plage(d.cotes)}</text>`}
          largeurLibelle=${220} hauteur=${22} margeValeur=${190} />
        ${ex3.length > 15 ? html`<button class="lien-plus" onClick=${() => setTout(!tout)}>${tout ? "عرض أقل" : `عرض الكل (${ex3.length})`}</button>` : null}
      <//>
      <${Carte} cls="l4" titre=${`${pct(dist[0].titres / totTitres, 0)} من العناوين لها نسخة واحدة فقط`} sous="عدد العناوين حسب عدد نسخها">
        <${BarresH} donnees=${dist} cle=${d => d.exemplaires} libelle=${d => d.exemplaires === "1" ? "نسخة واحدة" : d.exemplaires === "2" ? "نسختان" : d.exemplaires === "5 et plus" ? "5 نسخ أو أكثر" : `${d.exemplaires} نسخ`}
          valeur=${d => d.titres} couleur=${(d) => d === dist[0] ? C.petrole : C.bleuClair} largeurLibelle=${110} hauteur=${30} />
      <//>
      <${Carte} cls="l12" titre=${`${nb(inc.length, MOTS.serie)} ناقصة: المربعات الحمراء هي المجلدات التي يجب البحث عنها أو طلبها هبة`}
          sous="لكل سلسلة: المجلدات الموجودة (مربع ممتلئ) والناقصة (مربع أحمر متقطع)، من المجلد 1 إلى آخر مجلد معروف">
        <div class="tableau-wrap"><table class="tab cartes">
          <thead><tr><th>العنوان</th><th>المؤلف</th><th>القسم</th><th>المجلدات</th><th>الناقص</th></tr></thead>
          <tbody>${series.map(s => {
            const pres = new Set(s.volumes_presents.split(" ").map(Number));
            return html`<tr key=${s.titre_oeuvre + s.auteur}><td data-libelle="العنوان"><b>${s.titre_oeuvre}</b></td><td data-libelle="المؤلف">${s.auteur}</td>
              <td data-libelle="القسم">${s.categorie_ar}</td>
              <td data-libelle="المجلدات"><div class="cases">${d3.range(1, s.dernier + 1).map(i => html`<span key=${i} class=${pres.has(i) ? "present" : "manquant"} title=${pres.has(i) ? "موجود" : "ناقص"}>${i}</span>`)}</div></td>
              <td data-libelle="الناقص" style=${{ color: s.nb_manquants ? C.alerte : C.texte2 }}>${s.nb_manquants ? nb(s.nb_manquants, MOTS.volume) : "كاملة"}</td></tr>`;
          })}</tbody></table></div>
        <button class="lien-plus" onClick=${() => setToutesSeries(!toutesSeries)}>${toutesSeries ? "إخفاء السلاسل الكاملة" : `عرض السلاسل الكاملة أيضا (${T.series.length - inc.length})`}</button>
        <p class="note">ملاحظة: «آخر مجلد» هو أعلى رقم موجود في الفهرس؛ قد تكون للسلسلة مجلدات بعده.</p>
      <//>
    </div>`;
}

// =====================================================================================
// Page 6 · الفهرس · Le catalogue (la page des bénévoles, sur téléphone)
// =====================================================================================
export function Catalogue({ T, etat, maj }) {
  const [titre, setTitre] = React.useState(etat.saisie);
  const [auteur, setAuteur] = React.useState(etat.saisieAuteur);
  const [limite, setLimite] = React.useState(50);
  const cats = React.useMemo(() => [...T.categories_usage].sort((a, b) => d3.ascending(a.categorie_ar, b.categorie_ar)), [T]);
  const resultats = React.useMemo(() => filtrerCatalogue(T.catalogue, etat), [T, etat.saisie, etat.saisieAuteur, etat.famille, etat.categorie, etat.langue]);
  const chercher = e => { e.preventDefault(); maj({ saisie: titre, saisieAuteur: auteur }); setLimite(50); };
  React.useEffect(() => { const t = setTimeout(() => maj({ saisie: titre, saisieAuteur: auteur }), 250); return () => clearTimeout(t); }, [titre, auteur]);
  const vider = () => { setTitre(""); setAuteur(""); maj({ saisie: "", saisieAuteur: "", famille: null, categorie: null, langue: null }); };
  return html`
    <h1>ابحث عن كتاب في ${ent(T.catalogue.length)} نسخة</h1>
    <p class="chapeau">اكتب كما تشاء: بدون همزة أو تشكيل (اجاثا كريستى = أجاثا كريستي)، أو رقم التصنيف (مثل 810.12).</p>
    <section class="carte">
      <form class="recherche" onSubmit=${chercher} role="search">
        <label class="champ-large">العنوان أو رقم التصنيف أو أي كلمة
          <input type="search" value=${titre} onInput=${e => setTitre(e.target.value)} placeholder="مثلا: الايام طه حسين" autocomplete="off" /></label>
        <label>المؤلف<input type="search" value=${auteur} onInput=${e => setAuteur(e.target.value)} placeholder="مثلا: نجيب محفوظ" autocomplete="off" /></label>
        <label>القسم<select value=${etat.categorie ?? ""} onChange=${e => maj({ categorie: e.target.value || null })}>
          <option value="">كل الأقسام</option>${cats.map(c => html`<option key=${c.categorie_ar} value=${c.categorie_ar}>${c.categorie_ar}</option>`)}</select></label>
        <label>العائلة<select value=${etat.famille ?? ""} onChange=${e => maj({ famille: e.target.value || null, categorie: null })}>
          <option value="">كل العائلات</option>${Object.keys(FAMILLES).map(f => html`<option key=${f} value=${f}>${f}</option>`)}</select></label>
        <label>اللغة<select value=${etat.langue ?? ""} onChange=${e => maj({ langue: e.target.value || null })}>
          <option value="">كل اللغات</option>${T.langues.map(l => html`<option key=${l.langue} value=${l.langue}>${l.langue_ar}</option>`)}</select></label>
        <div style=${{ display: "flex", gap: "6px" }}><button class="bouton" type="submit">بحث</button>
          <button class="bouton secondaire" type="button" onClick=${vider}>مسح</button></div>
      </form>
      <p class="nb-resultats" aria-live="polite">${resultats.length === 0 ? "لا توجد نتيجة" : nb(resultats.length, MOTS.resultat)}</p>
      <div class="tableau-wrap"><table class="tab cartes">
        <thead><tr><th>رقم التصنيف</th><th>العنوان</th><th>المؤلف</th><th>القسم</th><th>عدد النسخ</th></tr></thead>
        <tbody>${resultats.slice(0, limite).map(r => html`<tr key=${r.id_unique}>
          <td data-libelle="رقم التصنيف"><span class="cote">${r.book_id}</span></td>
          <td data-libelle="العنوان"><b>${r.title || "—"}</b>${r.a_verifier ? html` <span style=${{ color: C.alerte, fontSize: "13px" }}>(${r.motif_ar})</span>` : null}</td>
          <td data-libelle="المؤلف">${r.auteur_reference || "—"}</td>
          <td data-libelle="القسم">${r.categorie_ar}</td>
          <td data-libelle="عدد النسخ" class="num">${r.exemplaires_du_titre}</td></tr>`)}</tbody></table></div>
      ${resultats.length > limite ? html`<button class="lien-plus" onClick=${() => setLimite(limite + 100)}>عرض المزيد (${ent(resultats.length - limite)} أخرى)</button>` : null}
    </section>`;
}

// Recherche tolérante : chaque mot tapé (normalisé) doit apparaître dans la colonne « recherche » ;
// une cote (chiffres et point) est cherchée exactement, puis par début si rien n'est exact.
export function filtrerCatalogue(cat, etat) {
  let r = cat;
  if (etat.famille) r = r.filter(d => d.famille_ar === etat.famille);
  if (etat.categorie) r = r.filter(d => d.categorie_ar === etat.categorie);
  if (etat.langue) r = r.filter(d => d.langue === etat.langue);
  const brut = (etat.saisie ?? "").trim();
  if (/^\d+(\.\d+)?(-b)?$/.test(brut)) {
    const exact = r.filter(d => d.book_id === brut || d.id_unique === brut);
    r = exact.length ? exact : r.filter(d => d.book_id.startsWith(brut));
  } else {
    const mots = normaliser(brut).split(" ").filter(Boolean);
    if (mots.length) r = r.filter(d => mots.every(m => d.recherche.includes(m)));
  }
  const motsA = normaliser(etat.saisieAuteur).split(" ").filter(Boolean);
  if (motsA.length) r = r.filter(d => motsA.every(m => d._auteur.includes(m)));
  return r;
}

// =====================================================================================
// Page 7 · الجودة · La qualité du catalogue
// =====================================================================================
export function Qualite({ T, etat, maj }) {
  const [motif, setMotif] = React.useState(null);
  const an = T.anomalies, tot = T.catalogue.length;
  const parMotif = d3.rollups(an, v => v.length, d => d.motif_ar).map(([m, n]) => ({ m, n })).sort((a, b) => b.n - a.n);
  const liste = an.filter(d => (!motif || d.motif_ar === motif) && (!etat.categorie || d.categorie_ar === etat.categorie));
  const apc = T.anomalies_par_categorie;
  const motifsFr = apc.columns.filter(c => c !== "categorie_ar" && c !== "aucune");
  const frVersAr = Object.fromEntries(an.map(d => [d.motif_verification, d.motif_ar]));
  const lignes = apc.map(r => ({ cat: r.categorie_ar, total: d3.sum(motifsFr, m => r[m]), ...r })).filter(r => r.total > 0).sort((a, b) => b.total - a.total);
  const j = T.journal_nettoyage;
  return html`
    <h1>${nb(an.length, MOTS.fiche)} تحتاج مراجعة، أي ${pct(an.length / tot)} من الفهرس</h1>
    <p class="chapeau">ما الذي يجب على المتطوعين تصحيحه؟ القائمة أسفل الصفحة قابلة للتصفية والتنزيل.</p>
    <div class="grille">
      <div class="l4 tuile alerte"><div class="valeur">${ent(an.length)}</div><div class="libelle">بطاقة تحتاج مراجعة</div>
        <div class="contexte">من أصل ${ent(tot)} نسخة في الفهرس (${pct(an.length / tot)})</div></div>
      <${Carte} cls="l8" titre=${`${nb(parMotif[0].n, MOTS.fiche)}: ${parMotif[0].m}`} sous="عدد البطاقات حسب سبب المراجعة · انقر على سبب لتصفية القائمة">
        <${BarresH} donnees=${parMotif} cle=${d => d.m} libelle=${d => d.m} valeur=${d => d.n}
          couleur=${d => d === parMotif[0] ? C.alerte : "#e8a3a3"} actif=${d => motif ? d.m === motif : null}
          onClick=${d => setMotif(motif === d.m ? null : d.m)} largeurLibelle=${190} hauteur=${28} />
      <//>
      <${Carte} cls="l12" titre=${`أكثر البطاقات في قسم ${lignes[0]?.cat ?? "–"} (${lignes[0]?.total ?? 0})`} sous="عدد البطاقات حسب القسم والسبب (الأقسام التي فيها بطاقة واحدة على الأقل)">
        <div class="tableau-wrap"><table class="tab">
          <thead><tr><th>القسم</th>${motifsFr.map(m => html`<th key=${m}>${frVersAr[m] ?? m}</th>`)}<th>المجموع</th></tr></thead>
          <tbody>${lignes.map(r => html`<tr key=${r.cat} class="cliquable" onClick=${() => maj({ categorie: etat.categorie === r.cat ? null : r.cat })}
              style=${{ outline: etat.categorie === r.cat ? `2px solid ${C.petrole}` : "none", cursor: "pointer" }}>
            <td>${r.cat}</td>
            ${motifsFr.map(m => { const v = r[m]; const fond = v === 0 ? "#fff" : d3.scaleThreshold().domain([2, 5, 15]).range(C.sequentiel.slice(1))(v);
              return html`<td key=${m} class="num" style=${{ background: fond, color: v >= 5 ? "#fff" : C.texte, textAlign: "center" }}>${v || ""}</td>`; })}
            <td class="num" style=${{ textAlign: "center", fontWeight: 700 }}>${r.total}</td></tr>`)}</tbody></table></div>
      <//>
      <${Carte} cls="l12" titre=${`قائمة البطاقات للتصحيح: ${nb(liste.length, MOTS.fiche)}`}
          sous=${[motif ? `السبب: ${motif}` : null, etat.categorie ? `القسم: ${etat.categorie}` : null].filter(Boolean).join(" · ") || "كل الأسباب وكل الأقسام"}>
        <div style=${{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
          <button class="bouton" onClick=${() => exporterCSV(liste, ["id_unique", "categorie_ar", "motif_ar", "author", "title"], "بطاقات_للمراجعة.csv")}>تنزيل القائمة (CSV)</button>
          ${motif || etat.categorie ? html`<button class="bouton secondaire" onClick=${() => { setMotif(null); maj({ categorie: null }); }}>إلغاء التصفية</button>` : null}
        </div>
        <div class="tableau-wrap" style=${{ maxHeight: "520px", overflowY: "auto" }}><table class="tab cartes">
          <thead><tr><th>رقم التصنيف</th><th>القسم</th><th>السبب</th><th>المؤلف (كما في الفهرس)</th><th>العنوان (كما في الفهرس)</th></tr></thead>
          <tbody>${liste.map(d => html`<tr key=${d.id_unique}><td data-libelle="رقم التصنيف"><span class="cote">${d.id_unique}</span></td>
            <td data-libelle="القسم">${d.categorie_ar}</td><td data-libelle="السبب" style=${{ color: C.alerte }}>${d.motif_ar}</td>
            <td data-libelle="المؤلف">${d.author || "—"}</td><td data-libelle="العنوان">${d.title || "—"}</td></tr>`)}</tbody></table></div>
      <//>
      <${Carte} cls="l12" titre=${`${nb(j.length, ["تصحيح آلي واحد", "تصحيحان آليان", "تصحيحات آلية", "تصحيحا آليا"])} قام بها البرنامج دون خطر`}
          sous="سجل التصحيحات التلقائية: ما تغيّر، ولماذا (القاعدة)" note="القواعد: R1 حذف عبارة «ضمان» الدخيلة في عناوين الاقتصاد · R2 حذف المسافات الزائدة · R3 حذف مؤلف وهمي (نقاط أو شرطات). ما لا يمكن التحقق منه آليا لا يُصحَّح بل يُدرج في القائمة أعلاه.">
        <div class="tableau-wrap"><table class="tab cartes">
          <thead><tr><th>رقم التصنيف</th><th>الخانة</th><th>قبل</th><th>بعد</th><th>القاعدة</th></tr></thead>
          <tbody>${j.map((r, i) => html`<tr key=${i}><td data-libelle="رقم التصنيف"><span class="cote">${r.book_id}</span></td>
            <td data-libelle="الخانة">${r.champ === "title" ? "العنوان" : "المؤلف"}</td><td data-libelle="قبل">${r.avant || "—"}</td>
            <td data-libelle="بعد">${r.apres || "(فارغ)"}</td><td data-libelle="القاعدة"><span class="cote">${r.regle.split(" ")[0]}</span></td></tr>`)}</tbody></table></div>
      <//>
    </div>`;
}
