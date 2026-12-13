import { useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import type { FigureSommets, NatureDesignation } from "../5e-4h/ui5e/ecransTrigo.types";

/**
 * Figure à points TOUCHABLES (décision du professeur du 13/12/2026, 5e (6h) « Orthogonalité dans l'espace »,
 * 56gen126–129) : l'élève désigne une droite, un plan ou un point en touchant ses points sur la figure. Le dessin de
 * base est le SVG de l'énoncé (le même que sur papier) ; une couche SVG de MÊME repère par-dessus trace ce qui est
 * désigné (droite prolongée, plan teinté, points entourés).
 *
 * - Toucher : le point le plus proche dans un rayon de 30 unités du repère (≥ 44 px à l'écran, la zone est invisible et
 *   plus grande que le point dessiné) ; toucher de nouveau un point le retire (géré par l'appelant, `onToucher`).
 * - Clavier : chaque point est focusable (Tab), Entrée ou Espace le touche ; anneau de focus dessiné.
 * - Lecteur d'écran : « sommet A », « point O », état « choisi ».
 * Le fond reste blanc (comme les croquis de l'espace de la 4e) : la figure se lit aussi en thème sombre.
 */

export interface DesignationVue {
  nature: NatureDesignation;
  noms: string[];
}

interface Props {
  figure: FigureSommets;
  /** Désignations de l'écran, une par champ « sommets » ; `actif` : celle que les touches modifient. */
  designations: DesignationVue[];
  actif: number;
  desactive?: boolean;
  onToucher: (nom: string) => void;
  largeurMax?: number;
}

const RAYON_TOUCHER = 30;
/** Couleurs fixes (fond blanc) : désignation active, autres désignations. */
const COULEUR_ACTIVE = "#1971c2";
const COULEUR_AUTRE = "#9c36b5";

export function DesignationSommets({ figure, designations, actif, desactive, onToucher, largeurMax = 380 }: Props) {
  const ref = useRef<SVGSVGElement | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const base = figure.svg.replace(/<svg ([^>]*?)width="([\d.]+)" height="([\d.]+)"/, '<svg $1style="width:100%;height:auto;display:block"');
  const choisis = new Set(designations[actif]?.noms ?? []);

  function toucherEn(ev: MouseEvent<SVGSVGElement>) {
    if (desactive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const x = ((ev.clientX - r.left) / r.width) * figure.largeur;
    const y = ((ev.clientY - r.top) / r.height) * figure.hauteur;
    let meilleur: string | null = null;
    let dMin = RAYON_TOUCHER;
    for (const p of figure.points) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d <= dMin) {
        dMin = d;
        meilleur = p.nom;
      }
    }
    if (meilleur) onToucher(meilleur);
  }

  function clavier(ev: KeyboardEvent<SVGGElement>, nom: string) {
    if (desactive) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      ev.stopPropagation();
      onToucher(nom);
    }
  }

  const position = (nom: string) => figure.points.find((p) => p.nom === nom) ?? null;

  const traces = designations.map((d, i) => {
    const couleur = i === actif ? COULEUR_ACTIVE : COULEUR_AUTRE;
    if (d.nature === "droite" && d.noms.length === 2 && figure.droite) {
      const s = figure.droite(d.noms[0], d.noms[1]);
      if (!s) return null;
      return <line key={`d${i}`} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={couleur} strokeWidth={3.5} strokeLinecap="round" opacity={0.9} />;
    }
    if (d.nature === "vecteur" && d.noms.length === 2) {
      // Vecteur (5e (6h), 56gen134) : flèche de l'origine (premier point touché) vers l'extrémité.
      const a = position(d.noms[0]);
      const b = position(d.noms[1]);
      if (!a || !b) return null;
      const L = Math.hypot(b.x - a.x, b.y - a.y);
      if (L < 1) return null;
      const ux = (b.x - a.x) / L;
      const uy = (b.y - a.y) / L;
      const pointe = { x: b.x - ux * 6, y: b.y - uy * 6 };
      const base = { x: pointe.x - ux * 14, y: pointe.y - uy * 14 };
      const tete = `${pointe.x.toFixed(1)},${pointe.y.toFixed(1)} ${(base.x - uy * 7).toFixed(1)},${(base.y + ux * 7).toFixed(1)} ${(base.x + uy * 7).toFixed(1)},${(base.y - ux * 7).toFixed(1)}`;
      return (
        <g key={`v${i}`} opacity={0.9}>
          <line x1={a.x} y1={a.y} x2={base.x} y2={base.y} stroke={couleur} strokeWidth={3.5} strokeLinecap="round" />
          <polygon points={tete} fill={couleur} />
        </g>
      );
    }
    if (d.nature === "plan" && d.noms.length >= 3 && figure.plan) {
      const poly = figure.plan(d.noms);
      if (!poly || poly.length < 3) return null;
      return <polygon key={`p${i}`} points={poly.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} fill={couleur} fillOpacity={0.22} stroke={couleur} strokeWidth={2} strokeLinejoin="round" />;
    }
    return null;
  });

  return (
    <div style={{ display: "flex", justifyContent: "center", margin: "8px 0" }}>
      <div style={{ position: "relative", width: "100%", maxWidth: largeurMax }}>
        <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: base }} />
        <svg
          ref={ref}
          viewBox={`0 0 ${figure.largeur} ${figure.hauteur}`}
          role="group"
          aria-label="Figure : touche les points pour désigner"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", cursor: desactive ? "default" : "pointer", touchAction: "manipulation" }}
          onClick={toucherEn}
        >
          {traces}
          {designations.map((d, i) =>
            i === actif
              ? null
              : d.noms.map((nom) => {
                  const p = position(nom);
                  return p ? <circle key={`a${i}-${nom}`} cx={p.x} cy={p.y} r={7} fill="none" stroke={COULEUR_AUTRE} strokeWidth={2.5} /> : null;
                }),
          )}
          {figure.points.map((p) => {
            const choisi = choisis.has(p.nom);
            const genre = p.genre === "point" ? "point" : "sommet";
            return (
              <g
                key={p.nom}
                role="button"
                tabIndex={desactive ? -1 : 0}
                aria-label={`${genre} ${p.nom}${choisi ? ", choisi" : ""}`}
                aria-pressed={choisi}
                onKeyDown={(ev) => clavier(ev, p.nom)}
                onFocus={() => setFocus(p.nom)}
                onBlur={() => setFocus((f) => (f === p.nom ? null : f))}
                style={{ outline: "none" }}
              >
                <circle cx={p.x} cy={p.y} r={RAYON_TOUCHER * 0.55} fill="transparent" />
                {choisi && <circle cx={p.x} cy={p.y} r={8} fill={COULEUR_ACTIVE} stroke="#ffffff" strokeWidth={2} />}
                {focus === p.nom && <circle cx={p.x} cy={p.y} r={13} fill="none" stroke="#e8590c" strokeWidth={2.5} strokeDasharray="4 3" />}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
