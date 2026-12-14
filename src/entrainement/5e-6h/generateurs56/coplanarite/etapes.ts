import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../communVectorielle/etapes";
import { etapeComposantes } from "../communVectorielle/briques";
import { comps, EX_NOMBRE, ILLISIBLE, l, nbL, pointL, qp, t, vecColL } from "../communVectorielle";
import type { ExerciceCP } from "./index";

/** Couche C de `56gen137`. */
type E = ExerciceCP;
const LET = ["x", "y", "z"];

const pointML = (nom: string, p: { x: number; y: number; z: number }, axe: number) => `${nom}(${comps(p).map((c, i) => (i === axe ? "m" : nbL(c))).join("\\,;")})`;
/** « r·a + s·b » écrit avec ses coefficients numériques : « 2r-3s ». */
const combRS = (a: number, b: number) => {
  const terme = (c: number, x: string, premier: boolean) => (c === 0 ? "" : `${c < 0 ? "-" : premier ? "" : "+"}${Math.abs(c) === 1 ? "" : Math.abs(c)}${x}`);
  const res = `${terme(a, "r", true)}${terme(b, "s", a === 0)}`;
  return res === "" ? "0" : res;
};

export function donnees(e: E): Frag[] {
  if (e.famille === "parametre")
    return [t("Dans un repère orthonormé de l'espace, on donne les points non alignés "), l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(", et le point "), l(pointML("D", e.D, e.axe)), t(".")];
  return [t("Dans un repère orthonormé de l'espace, on donne les vecteurs "), l(vecColL("u", e.u)), t(", "), l(vecColL("v", e.v)), t(" et "), l(vecColL("w", e.w)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "parametre") return [t("Quelle valeur faut-il donner à m pour que le point D appartienne au plan ABC ?")];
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

export function etapesCP(e: E): EtapeV[] {
  if (e.famille === "parametre") {
    const u = comps(e.u);
    const v = comps(e.v);
    const a = comps(e.A);
    const d = comps(e.D);
    const axes = [0, 1, 2].filter((i) => i !== e.axe);
    const ad = axes.map((i) => d[i] - a[i]);
    const cible = [0, 1, 2].map((i) => (i === e.axe ? NaN : d[i] - a[i]));
    void ad;
    const s3 = etapeRS(e, u, v, cible, axes, ["\\overrightarrow{AD}", "\\overrightarrow{AB}", "\\overrightarrow{AC}"]);
    s3.aide1 = { texte: [t("D est dans le plan ABC s'il existe r et s tels que "), l("\\overrightarrow{AD}=r\\,\\overrightarrow{AB}+s\\,\\overrightarrow{AC}"), t(". Les composantes de AD sans m donnent un système en r et s.")] };
    const i = e.axe;
    const valeur = e.r * u[i] + e.s * v[i];
    const s4: EtapeV = {
      id: "m",
      libelle: "La valeur de m",
      consigne: [t("Calcule m.")],
      saisie: {
        type: "nombres",
        champs: [{ label: "Valeur de m", labelLatex: "m=", placeholder: EX_NOMBRE, attendu: e.m }],
        candidats: [
          { valeurs: [valeur], message: `Ce nombre est la composante ${LET[i]} de AD : elle vaut m moins la coordonnée de A, ajoute encore celle-ci.` },
          { valeurs: [a[i] - valeur], message: "Attention au signe : m − (coordonnée de A) = r·(…) + s·(…)." },
        ],
      },
      aide1: { texte: [t("Écris la troisième équation (celle qui contient m) avec les valeurs de r et s trouvées.")] },
      aide2: { texte: [l(`m-${qp(a[i])}=${nbL(e.r)}\\cdot ${qp(u[i])}+${qp(e.s)}\\cdot ${qp(v[i])}`), t(" : il reste à calculer.")] },
      reponse: [l(`m=${nbL(e.m)}`)],
      recap: [l(`m=${nbL(e.m)}`)],
      corrige: [
        calcul(undefined, [ligne(`m-${qp(a[i])}=${nbL(e.r)}\\cdot ${qp(u[i])}+${qp(e.s)}\\cdot ${qp(v[i])}`, `composante ${LET[i]}`), ligne(`m-${qp(a[i])}=${nbL(valeur)}`), ligne(`m=${nbL(e.m)}`)]),
        resultat(undefined, [l(`m=${nbL(e.m)}`), t(" : alors D appartient au plan ABC.")]),
        piege(undefined, [t("La composante de AD contient m moins la coordonnée de A ; on garde les r et s trouvés avec les deux autres composantes.")]),
      ],
    };
    return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeComposantes("ac", "A", e.A, "C", e.C), s3, s4];
  }
  const u = comps(e.u);
  const v = comps(e.v);
  const w = comps(e.w);
  const s1 = etapeRS(e, u, v, w, [0, 1], ["\\vec{w}", "\\vec{u}", "\\vec{v}"]);
  const z = e.r * u[2] + e.s * v[2];
  const verdict = e.coplanaires ? "oui" : "non";
  const s2: EtapeV = {
    id: "verdict",
    libelle: "Coplanaires ?",
    consigne: [t("Avec ces valeurs de r et s, contrôle la troisième composante. Les vecteurs "), l("\\vec{u}"), t(", "), l("\\vec{v}"), t(" et "), l("\\vec{w}"), t(" sont-ils coplanaires ?")],
    saisie: {
      type: "choix",
      options: [
        { id: "oui", fragments: [t("Oui, ils sont coplanaires.")] },
        { id: "non", fragments: [t("Non, ils ne sont pas coplanaires.")] },
      ],
      bonne: verdict,
      messages: {
        oui: "Avec deux composantes, on trouve presque toujours r et s : c'est la troisième composante qui décide, et ici elle ne vérifie pas l'égalité.",
        non: "La troisième composante vérifie aussi l'égalité : w s'écrit r·u + s·v.",
      },
      explication: e.coplanaires ? "La troisième composante vérifie l'égalité : les vecteurs sont coplanaires." : "La troisième composante ne vérifie pas l'égalité : les vecteurs ne sont pas coplanaires.",
    },
    aide1: { texte: [t("Trois vecteurs sont coplanaires s'il existe r et s tels que "), l("\\vec{w}=r\\,\\vec{u}+s\\,\\vec{v}"), t(" pour les trois composantes.")] },
    aide2: { texte: [t("Calcule "), l(`${nbL(e.r)}\\cdot ${qp(u[2])}+${qp(e.s)}\\cdot ${qp(v[2])}`), t(" et compare à la troisième composante de "), l("\\vec{w}"), t(".")] },
    reponse: [t(e.coplanaires ? "Oui, coplanaires." : "Non, pas coplanaires.")],
    recap: [t(e.coplanaires ? "coplanaires" : "pas coplanaires")],
    corrige: [
      calcul(undefined, [ligne(`${nbL(e.r)}\\cdot ${qp(u[2])}+${qp(e.s)}\\cdot ${qp(v[2])}=${nbL(z)}`, "troisième composante de r·u + s·v"), ligne(e.coplanaires ? `${nbL(z)}=${nbL(w[2])}=z_{\\vec{w}}` : `${nbL(z)}\\neq ${nbL(w[2])}=z_{\\vec{w}}`)]),
      resultat(undefined, [t(e.coplanaires ? "L'égalité est vraie pour les trois composantes : " : "L'égalité est fausse pour la troisième composante : "), l(e.coplanaires ? `\\vec{w}=${nbL(e.r)}\\,\\vec{u}+${qp(e.s)}\\,\\vec{v}` : "\\vec{u},\\ \\vec{v},\\ \\vec{w}"), t(e.coplanaires ? ", les vecteurs sont coplanaires." : " ne sont pas coplanaires.")]),
      piege(undefined, [t("Trouver r et s avec deux composantes ne suffit pas : il faut contrôler la troisième.")]),
    ],
  };
  return [s1, s2];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "parametre") return [l(`m=${nbL(e.m)}`), t(" (r = "), l(nbL(e.r)), t(", s = "), l(nbL(e.s)), t(")")];
  return [t(e.coplanaires ? "Oui : " : "Non : "), l(e.coplanaires ? `\\vec{w}=${nbL(e.r)}\\,\\vec{u}+${qp(e.s)}\\,\\vec{v}` : `r=${nbL(e.r)},\\ s=${nbL(e.s)}`), t(e.coplanaires ? "." : " ne conviennent pas pour la troisième composante.")];
}
