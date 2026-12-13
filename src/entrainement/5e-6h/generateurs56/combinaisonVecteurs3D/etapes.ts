import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat as resultatC, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../communVectorielle/etapes";
import { etapeComposantes } from "../communVectorielle/briques";
import { add, AXES, colL, combinaisonL, comps, EX_NOMBRE, ILLISIBLE, l, mul, nbL, pointL, qp, t, v3, vecColL, vecL } from "../communVectorielle";
import type { ExerciceCV, Groupe } from "./index";
import { resultat } from "./index";

/** Couche C de `56gen133`. */
type E = ExerciceCV;
const NOMS = ["u", "v", "w"];

/** Écriture d'un groupe : « 2(\vec{u}-\vec{v}) », « -(\vec{u}+2\vec{w}) », ou un seul terme « -6\vec{v} ». */
function groupeL(g: Groupe, premier: boolean): string {
  const termes = g.coefs.map((c, j) => [c, NOMS[j]] as [number, string]).filter(([c]) => c !== 0);
  if (termes.length === 1) {
    const [c, n] = termes[0];
    const k = c * g.facteur;
    const s = combinaisonL([[k, n]]);
    return premier || s.startsWith("-") ? s : `+${s}`;
  }
  const dedans = combinaisonL(termes);
  const f = g.facteur;
  const signe = f < 0 ? "-" : premier ? "" : "+";
  const a = Math.abs(f);
  return `${signe}${a === 1 ? "" : a}\\left(${dedans}\\right)`;
}
export const expressionL = (e: E) => e.groupes.map((g, i) => groupeL(g, i === 0)).join("");
export const reduiteL = (e: E) => combinaisonL(e.coefs.map((c, j) => [c, NOMS[j]] as [number, string]));
const combinaisonPointsL = (e: E) => combinaisonL([
  [e.coefs[0], "u"],
  [e.coefs[1], "v"],
]);

export function donnees(e: E): Frag[] {
  if (e.famille === "points")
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
  return [t("Dans un repère orthonormé de l'espace, on donne les vecteurs "), l(vecColL("u", e.u)), t(", "), l(vecColL("v", e.v)), t(" et "), l(vecColL("w", e.w)), t(". On considère le vecteur "), l(`\\vec{r}=${expressionL(e)}`), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "points") return [t("Calcule les composantes des vecteurs "), l("\\vec{u}"), t(", "), l("\\vec{v}"), t(" et "), l(combinaisonPointsL(e)), t(".")];
  return [t("Réduis l'expression de "), l("\\vec{r}"), t(", puis calcule ses composantes.")];
}

function etapeCombinaison(e: E, id: string, etiquette: string, consigne: Frag[]): EtapeV {
  const r = resultat(e);
  const vecs = [e.u, e.v, e.w];
  const actifs = e.coefs.map((c, j) => [c, j] as [number, number]).filter(([c]) => c !== 0);
  const lignes = AXES.map((ax, i) => `${ax}=${actifs.map(([c, j], m) => `${m === 0 ? (c < 0 ? "-" : "") : c < 0 ? "-" : "+"}${nbL(Math.abs(c))}\\cdot ${qp(comps(vecs[j])[i])}`).join("")}=${nbL(comps(r)[i])}`);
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
  if (e.famille === "points") {
    const s1 = etapeComposantes("u", "A", e.A, "B", e.B, { nomVecteur: "u" });
    const s2 = etapeComposantes("v", "C", e.C, "D", e.D, { nomVecteur: "v" });
    const et = combinaisonPointsL(e);
    return [s1, s2, etapeCombinaison(e, "combinaison", et, [t("Calcule les composantes du vecteur "), l(et), t(".")])];
  }
  const red = e.coefs;
  const brut: [number, number, number] = [0, 1, 2].map((j) => e.groupes.reduce((s, g) => s + g.coefs[j] * (Math.abs(g.facteur) === 1 ? 1 : 1), 0)) as [number, number, number];
  const sansSigne: [number, number, number] = [0, 1, 2].map((j) => e.groupes.reduce((s, g) => s + g.coefs[j] * Math.abs(g.facteur), 0)) as [number, number, number];
  const developpe = e.groupes
    .flatMap((g) => g.coefs.map((c, j) => [c * g.facteur, NOMS[j]] as [number, string]).filter(([c]) => c !== 0))
    .map(([c, n], i) => `${i === 0 ? (c < 0 ? "-" : "") : c < 0 ? "-" : "+"}${Math.abs(c) === 1 ? "" : nbL(Math.abs(c))}\\vec{${n}}`)
    .join("");
  const s1: EtapeV = {
    id: "reduction",
    libelle: "Réduire l'expression",
    consigne: [t("Réduis l'expression : écris "), l("\\vec{r}"), t(" sous la forme "), l("a\\vec{u}+b\\vec{v}+c\\vec{w}"), t(" (un coefficient peut valoir 0).")],
    saisie: {
      type: "nombres",
      enLigne: true,
      illisible: ILLISIBLE.coefficient,
      champs: [
        { label: "Coefficient a de u", labelLatex: "a=", placeholder: EX_NOMBRE, attendu: red[0] },
        { label: "Coefficient b de v", labelLatex: "b=", placeholder: EX_NOMBRE, attendu: red[1] },
        { label: "Coefficient c de w", labelLatex: "c=", placeholder: EX_NOMBRE, attendu: red[2] },
      ],
      candidats: [
        { valeurs: brut, message: "Le nombre devant une parenthèse multiplie chacun des termes de la parenthèse : distribue-le avant de regrouper." },
        { valeurs: sansSigne, message: "Un « − » devant une parenthèse change le signe de tous les termes de la parenthèse." },
      ],
    },
    aide1: { texte: [t("Distribue chaque nombre sur toute sa parenthèse (signe compris), puis regroupe les termes en "), l("\\vec{u}"), t(", en "), l("\\vec{v}"), t(" et en "), l("\\vec{w}"), t(".")] },
    aide2: { texte: [t("Après distribution, l'expression devient "), l(developpe), t(". Il reste à regrouper.")] },
    reponse: [l(`\\vec{r}=${reduiteL(e)}`)],
    recap: [l(`\\vec{r}=${reduiteL(e)}`)],
    corrige: [
      utilise(undefined, [t("Distributivité ("), l("k(\\vec{u}+\\vec{v})=k\\vec{u}+k\\vec{v}"), t("), puis regroupement des termes d'un même vecteur.")]),
      calcul(undefined, [ligne(`\\vec{r}=${expressionL(e)}`), ligne(`=${developpe}`, "on distribue"), ligne(`=${reduiteL(e)}`, "on regroupe")]),
      resultatC(undefined, [l(`\\vec{r}=${reduiteL(e)}`)]),
      piege(undefined, [t("Un « − » devant une parenthèse change le signe de tous ses termes.")]),
    ],
  };
  return [s1, etapeCombinaison(e, "composantes", "\\vec{r}", [t("Calcule les composantes de "), l(`\\vec{r}=${reduiteL(e)}`), t(".")])];
}

export function reponseBreve(e: E): Frag[] {
  const r = resultat(e);
  if (e.famille === "points") return [l(vecColL("u", e.u)), t(", "), l(vecColL("v", e.v)), t(", "), l(`${combinaisonPointsL(e)}${colL(r)}`)];
  return [l(`\\vec{r}=${reduiteL(e)}`), t(", "), l(`\\vec{r}${colL(r)}`)];
}
void vecL;
