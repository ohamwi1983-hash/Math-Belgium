import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { etapeComposantes } from "../../../5e-6h/generateurs56/communVectorielle/briques";
import { comps, EX_NOMBRE, ILLISIBLE, l, nbL, pointL, qp, t, vecColL } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceCP } from "./index";

/** Couche C de `64gen39` (copie de `56gen137` : `parametre` devenu `points`, avec un écran de verdict). */
type E = ExerciceCP;
const LET = ["x", "y", "z"];
/** Nom d'un vecteur sans sa flèche (« AD », « w »), pour un message en texte. */
const brut = (x: string) => x.replace(/\\(vec|overrightarrow)\{([^}]*)\}/g, "$2");

/** « r·a + s·b » écrit avec ses coefficients numériques : « 2r-3s ». */
const combRS = (a: number, b: number) => {
  const terme = (c: number, x: string, premier: boolean) => (c === 0 ? "" : `${c < 0 ? "-" : premier ? "" : "+"}${Math.abs(c) === 1 ? "" : Math.abs(c)}${x}`);
  const res = `${terme(a, "r", true)}${terme(b, "s", a === 0)}`;
  return res === "" ? "0" : res;
};

export function donnees(e: E): Frag[] {
  if (e.famille === "points")
    return [t("Dans un repère orthonormé de l'espace, on donne les points non alignés "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(", et le point "), l(pointL("D", e.D)), t(".")];
  return [t("Dans un repère orthonormé de l'espace, on donne les vecteurs "), l(vecColL("u", e.u)), t(", "), l(vecColL("v", e.v)), t(" et "), l(vecColL("w", e.w)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "points") return [t("Les points A, B, C et D sont-ils coplanaires ? Justifie.")];
  return [t("Les vecteurs "), l("\\vec{u}"), t(", "), l("\\vec{v}"), t(" et "), l("\\vec{w}"), t(" sont-ils coplanaires ? Justifie.")];
}

/** Étape « r et s » à partir de deux composantes (indices `axes`) de cible = r·a + s·b. */
function etapeRS(e: E, a: number[], b: number[], cible: number[], axes: number[], noms: [string, string, string]): EtapeV {
  const [nc, na, nb] = noms;
  const eqs = axes.map((i) => `${combRS(a[i], b[i])}=${nbL(cible[i])}`);
  const fauxSigne = [-e.r, -e.s];
  return {
    id: "rs",
    libelle: "Les réels r et s",
    consigne: [t("Cherche les réels r et s tels que "), l(`${nc}=r\\,${na}+s\\,${nb}`), t(` en utilisant les composantes ${LET[axes[0]]} et ${LET[axes[1]]}.`)],
    saisie: {
      type: "nombres",
      enLigne: true,
      illisible: ILLISIBLE.nombre,
      champs: [
        { label: "Réel r", labelLatex: "r=", placeholder: EX_NOMBRE, attendu: e.r },
        { label: "Réel s", labelLatex: "s=", placeholder: EX_NOMBRE, attendu: e.s },
      ],
      candidats: [
        { valeurs: [e.s, e.r], message: "r et s sont échangés : r multiplie le premier vecteur, s le second." },
        { valeurs: fauxSigne, message: "Les signes sont inversés : vérifie tes valeurs dans les deux équations." },
      ],
    },
    aide1: { texte: [t("Écris l'égalité composante par composante : chaque composante donne une équation en r et s. Avec deux composantes, on obtient un système de deux équations à deux inconnues.")] },
    aide2: { texte: [t("Le système à résoudre est "), l(`\\begin{cases}${eqs[0]}\\\\${eqs[1]}\\end{cases}`), t(".")] },
    reponse: [l(`r=${nbL(e.r)}`), t(" et "), l(`s=${nbL(e.s)}`)],
    recap: [l(`r=${nbL(e.r)},\\ s=${nbL(e.s)}`)],
    corrige: [
      utilise(undefined, [l(`${nc}=r\\,${na}+s\\,${nb}`), t(` : on écrit l'égalité des composantes ${LET[axes[0]]} et ${LET[axes[1]]}.`)]),
      calcul(undefined, [ligne(`{\\begin{cases}${eqs[0]}\\\\${eqs[1]}\\end{cases}}`), ligne(`r=${nbL(e.r)}\\quad s=${nbL(e.s)}`, "par substitution ou par combinaison")]),
      resultat(undefined, [l(`r=${nbL(e.r)}`), t(" et "), l(`s=${nbL(e.s)}`)]),
    ],
  };
}

/** Écran « verdict » : la troisième composante (indice `axe`) vérifie-t-elle cible = r·a + s·b ? */
function etapeVerdict(e: E, a: number[], b: number[], cible: number[], noms: [string, string, string], oui: string, non: string): EtapeV {
  const [nc, na, nb] = noms;
  const i = e.axe;
  const z = e.r * a[i] + e.s * b[i];
  const zL = `${LET[i]}_{${nc}}`;
  return {
    id: "verdict",
    libelle: "Coplanaires ?",
    consigne: [t(`Avec ces valeurs de r et s, contrôle la composante ${LET[i]}. `), t(e.famille === "points" ? "Les points A, B, C et D sont-ils coplanaires ?" : "Les vecteurs "), ...(e.famille === "points" ? [] : [l("\\vec{u}"), t(", "), l("\\vec{v}"), t(" et "), l("\\vec{w}"), t(" sont-ils coplanaires ?")])],
    saisie: {
      type: "choix",
      options: [
        { id: "oui", fragments: [t(oui)] },
        { id: "non", fragments: [t(non)] },
      ],
      bonne: e.coplanaires ? "oui" : "non",
      messages: {
        oui: "Avec deux composantes, on trouve presque toujours r et s : c'est la troisième composante qui décide, et ici elle ne vérifie pas l'égalité.",
        non: `La troisième composante vérifie aussi l'égalité : ${brut(nc)} s'écrit r·${brut(na)} + s·${brut(nb)}.`,
      },
      explication: e.coplanaires ? `La troisième composante vérifie l'égalité : ${e.famille === "points" ? "les points" : "les vecteurs"} sont coplanaires.` : `La troisième composante ne vérifie pas l'égalité : ${e.famille === "points" ? "les points" : "les vecteurs"} ne sont pas coplanaires.`,
    },
    aide1: {
      texte:
        e.famille === "points"
          ? [t("A, B, C ne sont pas alignés. D est dans le plan ABC s'il existe r et s tels que "), l(`${nc}=r\\,${na}+s\\,${nb}`), t(" pour les TROIS composantes.")]
          : [t("Les vecteurs "), l(na), t(" et "), l(nb), t(" ne sont pas colinéaires. "), l(nc), t(" leur est coplanaire s'il existe r et s tels que "), l(`${nc}=r\\,${na}+s\\,${nb}`), t(" pour les TROIS composantes.")],
    },
    aide2: { texte: [t("Calcule "), l(`${nbL(e.r)}\\cdot ${qp(a[i])}+${qp(e.s)}\\cdot ${qp(b[i])}`), t(" et compare à "), l(`${zL}=${nbL(cible[i])}`), t(".")] },
    reponse: [t(e.coplanaires ? "Oui, coplanaires." : "Non, pas coplanaires.")],
    recap: [t(e.coplanaires ? "coplanaires" : "pas coplanaires")],
    corrige: [
      calcul(undefined, [ligne(`${nbL(e.r)}\\cdot ${qp(a[i])}+${qp(e.s)}\\cdot ${qp(b[i])}=${nbL(z)}`, `composante ${LET[i]} de r·${brut(na)} + s·${brut(nb)}`), ligne(e.coplanaires ? `${nbL(z)}=${nbL(cible[i])}=${zL}` : `${nbL(z)}\\neq ${nbL(cible[i])}=${zL}`)]),
      resultat(undefined, e.coplanaires ? [t("L'égalité est vraie pour les trois composantes : "), l(`${nc}=${nbL(e.r)}\\,${na}+${qp(e.s)}\\,${nb}`), t(e.famille === "points" ? " : A, B, C et D sont coplanaires." : " : les vecteurs sont coplanaires.")] : [t(`L'égalité est fausse pour la composante ${LET[i]} : `), t(e.famille === "points" ? "A, B, C et D ne sont pas coplanaires." : "les vecteurs ne sont pas coplanaires.")]),
      piege(undefined, [t("Trouver r et s avec deux composantes ne suffit pas : il faut contrôler la troisième.")]),
    ],
  };
}

export function etapesCP(e: E): EtapeV[] {
  if (e.famille === "points") {
    const u = comps(e.u);
    const v = comps(e.v);
    const ad = comps(e.w);
    const axes = [0, 1, 2].filter((i) => i !== e.axe);
    const s3 = etapeRS(e, u, v, ad, axes, ["\\overrightarrow{AD}", "\\overrightarrow{AB}", "\\overrightarrow{AC}"]);
    s3.aide1 = { texte: [t("A, B, C ne sont pas alignés : D est dans le plan ABC s'il existe r et s tels que "), l("\\overrightarrow{AD}=r\\,\\overrightarrow{AB}+s\\,\\overrightarrow{AC}"), t(". Calcule les composantes de "), l("\\overrightarrow{AD}"), t(", puis écris deux de ces équations : c'est un système en r et s.")] };
    const s4 = etapeVerdict(e, u, v, ad, ["\\overrightarrow{AD}", "\\overrightarrow{AB}", "\\overrightarrow{AC}"], "Oui, A, B, C et D sont coplanaires.", "Non, A, B, C et D ne sont pas coplanaires.");
    return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeComposantes("ac", "A", e.A, "C", e.C), s3, s4];
  }
  const u = comps(e.u);
  const v = comps(e.v);
  const w = comps(e.w);
  const s1 = etapeRS(e, u, v, w, [0, 1], ["\\vec{w}", "\\vec{u}", "\\vec{v}"]);
  s1.aide1 = { texte: [t("Les vecteurs "), l("\\vec{u}"), t(" et "), l("\\vec{v}"), t(" ne sont pas colinéaires. Écris l'égalité "), l("\\vec{w}=r\\,\\vec{u}+s\\,\\vec{v}"), t(" composante par composante : avec deux composantes, on obtient un système de deux équations à deux inconnues.")] };
  return [s1, etapeVerdict(e, u, v, w, ["\\vec{w}", "\\vec{u}", "\\vec{v}"], "Oui, ils sont coplanaires.", "Non, ils ne sont pas coplanaires.")];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "points")
    return [t(e.coplanaires ? "Oui : " : "Non : "), l(e.coplanaires ? `\\overrightarrow{AD}=${nbL(e.r)}\\,\\overrightarrow{AB}+${qp(e.s)}\\,\\overrightarrow{AC}` : `r=${nbL(e.r)},\\ s=${nbL(e.s)}`), t(e.coplanaires ? ", les points sont coplanaires." : " ne conviennent pas pour la troisième composante : les points ne sont pas coplanaires.")];
  return [t(e.coplanaires ? "Oui : " : "Non : "), l(e.coplanaires ? `\\vec{w}=${nbL(e.r)}\\,\\vec{u}+${qp(e.s)}\\,\\vec{v}` : `r=${nbL(e.r)},\\ s=${nbL(e.s)}`), t(e.coplanaires ? "." : " ne conviennent pas pour la troisième composante.")];
}
