// Graphiques réutilisables. React dessine le SVG, D3 calcule les échelles et les formes.
// Le SVG garde des coordonnées de gauche à droite ; la lecture de droite à gauche est obtenue
// en plaçant les libellés à droite et en inversant les échelles quand l'ordre a un sens.
import { html, C, ent, dec, useLargeur } from "./outils.js";

export const InfoContexte = React.createContext({ montrer() {}, cacher() {} });

// Texte arabe dans un SVG : direction rtl, ancré par son bord droit (x = bord droit)
export const T = ({ x, y, children, cls = "", poids, taille, couleur, ancre = "start", ...r }) => html`
  <text x=${x} y=${y} direction="rtl" text-anchor=${ancre} class=${cls}
    style=${{ fontWeight: poids, fontSize: taille, fill: couleur }} ...${r}>${children}</text>`;
// Nombre dans un SVG (toujours de gauche à droite)
export const N = ({ x, y, children, ancre = "end", cls = "valeur", couleur, ...r }) => html`
  <text x=${x} y=${y} direction="ltr" text-anchor=${ancre} class=${cls} style=${{ fill: couleur }} ...${r}>${children}</text>`;

// ------------------------------------------------------------------ barres horizontales (de droite à gauche)
export function BarresH({ donnees, cle, libelle, valeur, couleur = () => C.bleuClair, format = ent,
  actif = () => null, onClick, info, reference, largeurLibelle = 150, hauteur = 22, apres, margeValeur = 62 }) {
  const [ref, w] = useLargeur();
  const { montrer, cacher } = React.useContext(InfoContexte);
  const lw = Math.min(largeurLibelle, w * 0.42);
  const xr = w - lw - 8;                                     // départ des barres (à droite)
  const x = d3.scaleLinear().domain([0, d3.max(donnees, valeur) || 1]).range([0, Math.max(40, xr - margeValeur)]);
  const h = donnees.length * hauteur + (reference ? 22 : 6);
  const y0 = reference ? 20 : 2;
  return html`<div class="graphe" ref=${ref}>
    <svg width=${w} height=${h} role="img">
      ${donnees.map((d, i) => {
        const a = actif(d), y = y0 + i * hauteur, v = valeur(d);
        return html`<g key=${cle(d)} opacity=${a === false ? 0.3 : 1} class=${onClick ? "cliquable" : ""}
            onClick=${onClick ? () => onClick(d) : null}
            onMouseMove=${info ? e => montrer(e, info(d)) : null} onMouseLeave=${cacher}>
          <rect x=${0} y=${y} width=${w} height=${hauteur} fill="transparent" />
          <${T} x=${w} y=${y + hauteur / 2 + 4} poids=${a ? 700 : null}>${libelle(d)}<//>
          <rect x=${xr - x(v)} y=${y + 3} width=${Math.max(x(v), v > 0 ? 1 : 0)} height=${hauteur - 6} rx="2"
            fill=${couleur(d)} stroke=${a ? C.texte : "none"} stroke-width="1.5" />
          <${N} x=${xr - x(v) - 4} y=${y + hauteur / 2 + 4}>${format(v)}<//>
          ${apres ? apres(d, xr - x(v) - 4, y + hauteur / 2 + 4) : null}
        </g>`;
      })}
      ${reference ? html`<g>
        <line x1=${xr - x(reference.valeur)} x2=${xr - x(reference.valeur)} y1=${14} y2=${h} stroke=${C.texte} stroke-dasharray="4 3" />
        <${T} x=${xr - x(reference.valeur) + 4} y=${11} cls="petit">${reference.libelle}<//>
      </g>` : null}
    </svg></div>`;
}

// ------------------------------------------------------------------ colonnes dans le temps (le plus ancien à droite)
export function ColonnesTemps({ donnees, cle, valeur, couleur, libelleX, ligne, annotations = [], hauteur = 260, info, formatY = ent }) {
  const [ref, w] = useLargeur();
  const { montrer, cacher } = React.useContext(InfoContexte);
  const m = { haut: 34, bas: 40, gauche: 8, droite: 36 };
  const x = d3.scaleBand().domain(donnees.map(cle)).range([w - m.droite, m.gauche]).padding(0.18);   // droite -> gauche
  const max = d3.max(donnees, d => Math.max(valeur(d), ligne ? (ligne(d) ?? 0) : 0));
  const y = d3.scaleLinear().domain([0, max * 1.12]).nice().range([hauteur - m.bas, m.haut]);
  const chemin = ligne ? d3.line().defined(d => ligne(d) != null).x(d => x(cle(d)) + x.bandwidth() / 2).y(d => y(ligne(d)))(donnees) : null;
  return html`<div class="graphe" ref=${ref}>
    <svg width=${w} height=${hauteur} role="img">
      <g class="axe">${y.ticks(4).map(t => html`<g key=${t}>
        <line x1=${m.gauche} x2=${w - m.droite} y1=${y(t)} y2=${y(t)} stroke-dasharray="2 3" />
        <${N} x=${w - m.droite + 30} y=${y(t) + 4} cls="petit">${formatY(t)}<//></g>`)}</g>
      ${donnees.map(d => html`<rect key=${cle(d)} x=${x(cle(d))} y=${y(valeur(d))} width=${x.bandwidth()}
          height=${y(0) - y(valeur(d))} fill=${couleur(d)} rx="1.5"
          onMouseMove=${info ? e => montrer(e, info(d)) : null} onMouseLeave=${cacher} />`)}
      ${chemin ? html`<path d=${chemin} fill="none" stroke=${C.texte} stroke-width="1.6" />` : null}
      ${donnees.map(d => libelleX(d) ? html`<${T} key=${"l" + cle(d)} x=${x(cle(d)) + x.bandwidth() / 2} y=${hauteur - m.bas + 16}
          ancre="middle" cls="petit">${libelleX(d)}<//>` : null)}
      ${annotations.map((a, i) => {
        const cx = x(a.cle) + x.bandwidth() / 2, cy = y(a.valeur);
        return html`<g key=${"a" + i}>
          <line x1=${cx} x2=${cx} y1=${cy - 4} y2=${cy - 18} stroke=${a.couleur ?? C.texte} />
          <${T} x=${cx + (a.decalage ?? 0)} y=${cy - 22} ancre=${a.ancre ?? "middle"} poids="500" couleur=${a.couleur}>${a.texte}<//>
        </g>`;
      })}
    </svg></div>`;
}

// ------------------------------------------------------------------ mini-série sans axes (sparkline)
export function Sparkline({ donnees, valeur, incomplet, hauteur = 56 }) {
  const [ref, w] = useLargeur(300);
  const x = d3.scaleLinear().domain([0, donnees.length - 1]).range([w - 6, 6]);      // le plus ancien à droite
  const y = d3.scaleLinear().domain([0, d3.max(donnees, valeur)]).range([hauteur - 6, 6]);
  const complets = donnees.filter(d => !incomplet(d));
  const ligne = d3.line().x(d => x(donnees.indexOf(d))).y(d => y(valeur(d)));
  const dern = donnees[donnees.length - 1];
  return html`<div class="graphe" ref=${ref}><svg width=${w} height=${hauteur} aria-hidden="true">
    <path d=${ligne(complets)} fill="none" stroke=${C.petrole} stroke-width="2" />
    ${incomplet(dern) ? html`<path d=${ligne(donnees.slice(-2))} fill="none" stroke=${C.alerte} stroke-dasharray="3 3" stroke-width="2" />
      <circle cx=${x(donnees.length - 1)} cy=${y(valeur(dern))} r="3.5" fill="#fff" stroke=${C.alerte} stroke-width="2" />` : null}
  </svg></div>`;
}

// Petit axe de valeurs pour les graphiques horizontaux
export function Legende({ items }) {
  return html`<div class="legende">${items.map(it => html`<span key=${it.texte}><i style=${{ background: it.couleur, border: it.bord }}></i>${it.texte}</span>`)}</div>`;
}
