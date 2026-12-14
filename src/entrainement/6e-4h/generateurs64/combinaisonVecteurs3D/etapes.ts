// Copie 6e (4h) de `5e-6h/generateurs56/combinaisonVecteurs3D/etapes.ts` (64gen33 ← 56gen133, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat as resultatC, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { etapeComposantes } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import { add, AXES, colL, combinaisonL, comps, l, mul, nbL, pointL, qp, t, v3, vecColL, vecL } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceCV } from "./index";
import { resultat } from "./index";

/** Couche C de `64gen33` (copie de 56gen133 : seule la famille « points » est gardée). */
type E = ExerciceCV;

const combinaisonPointsL = (e: E) => combinaisonL([
  [e.coefs[0], "u"],
  [e.coefs[1], "v"],
]);

export function donnees(e: E): Frag[] {
  return [
      t("Dans un repère orthonormé de l'espace, on donne les points "),
      l(pointL("A", e.A)),
      t(", "),
      l(pointL("B", e.B)),
      t(", "),
      l(pointL("C", e.C)),
      t(" et "),
      l(pointL("D", e.D)),
      t(". On pose "),
      l("\\vec{u}=\\overrightarrow{AB}"),
      t(" et "),
      l("\\vec{v}=\\overrightarrow{CD}"),
      t("."),
    ];
}

export function consignePapier(e: E): Frag[] {
  return [t("Calcule les composantes des vecteurs "), l("\\vec{u}"), t(", "), l("\\vec{v}"), t(" et "), l(combinaisonPointsL(e)), t(".")];
}

function etapeCombinaison(e: E, id: string, etiquette: string, consigne: Frag[]): EtapeV {
  const r = resultat(e);
  const vecs = [e.u, e.v, e.w];
  const actifs = e.coefs.map((c, j) => [c, j] as [number, number]).filter(([c]) => c !== 0);
  // Coefficient 1 (u + v, ex. 8 a du manuel 4h) : la composante seule, sans « 1· ».
  const lignes = AXES.map((ax, i) => `${ax}=${actifs.map(([c, j], m) => `${m === 0 ? (c < 0 ? "-" : "") : c < 0 ? "-" : "+"}${Math.abs(c) === 1 ? qp(comps(vecs[j])[i]) : `${nbL(Math.abs(c))}\\cdot ${qp(comps(vecs[j])[i])}`}`).join("")}=${nbL(comps(r)[i])}`);
  const somme = actifs.reduce((s, [, j]) => add(s, vecs[j]), v3(0, 0, 0));
  const signeFaux = actifs.reduce((s, [c, j], m) => add(s, mul(vecs[j], m === actifs.length - 1 ? -c : c)), v3(0, 0, 0));
  return {
    id,
    libelle: "Composantes de la combinaison",
    consigne,
    saisie: {
      type: "triplet",
      indice: etiquette,
      nom: "la combinaison",
      nature: "vecteur",
      attendu: r,
      candidats: [
        { valeur: somme, message: "Tu as additionné les vecteurs sans leurs coefficients : multiplie d'abord chaque composante par son coefficient." },
        { valeur: signeFaux, message: "Attention au signe du dernier coefficient : il s'applique à toutes les composantes du vecteur." },
      ],
    },
    aide1: { texte: [t("On calcule composante par composante : chaque composante d'un vecteur est multipliée par son coefficient, puis on additionne.")], latex: "a\\vec{u}+b\\vec{v}\\begin{pmatrix}a\\,x_u+b\\,x_v\\\\a\\,y_u+b\\,y_v\\\\a\\,z_u+b\\,z_v\\end{pmatrix}" },
    aide2: { texte: [t("Première composante : "), l(lignes[0]), t(". Fais de même pour y et z.")] },
    reponse: [l(`${etiquette}${colL(r)}`)],
    recap: [l(`${etiquette}${colL(r)}`)],
    corrige: [
      utilise(undefined, [t("Composantes d'une combinaison : on multiplie par les coefficients, puis on additionne, composante par composante.")]),
      calcul(undefined, lignes.map((x) => ligne(x))),
      resultatC(undefined, [l(`${etiquette}${colL(r)}`)]),
      piege(undefined, [t("Le signe d'un coefficient s'applique aux trois composantes, la troisième comprise.")]),
    ],
  };
}

export function etapesCV(e: E): EtapeV[] {
  const s1 = etapeComposantes("u", "A", e.A, "B", e.B, { nomVecteur: "u" });
  const s2 = etapeComposantes("v", "C", e.C, "D", e.D, { nomVecteur: "v" });
  const et = combinaisonPointsL(e);
  return [s1, s2, etapeCombinaison(e, "combinaison", et, [t("Calcule les composantes du vecteur "), l(et), t(".")])];
}

export function reponseBreve(e: E): Frag[] {
  const r = resultat(e);
  return [l(vecColL("u", e.u)), t(", "), l(vecColL("v", e.v)), t(", "), l(`${combinaisonPointsL(e)}${colL(r)}`)];
}
void vecL;
