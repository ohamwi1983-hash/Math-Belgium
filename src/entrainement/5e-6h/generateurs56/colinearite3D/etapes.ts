import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../communVectorielle/etapes";
import { etapeComposantes } from "../communVectorielle/briques";
import { AXES, colL, comps, EX_NOMBRE, ILLISIBLE, l, nbL, pointL, proche, qp, t, vecL } from "../communVectorielle";
import type { ExerciceCO } from "./index";
import { AB, AC, CD } from "./index";

/** Couche C de `56gen136`. */
type E = ExerciceCO;
const LETTRES = ["x", "y", "z"];

/** Point avec une coordonnée inconnue m (famille `parametre`). */
const pointMl = (nom: string, p: { x: number; y: number; z: number }, axe: number) => `${nom}(${comps(p).map((c, i) => (i === axe ? "m" : nbL(c))).join("\\,;")})`;

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, on donne les points ");
  if (e.famille === "vecteurs") return [rep, l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(", "), l(pointL("C", e.C)), t(" et "), l(pointL("D", e.D)), t(".")];
  if (e.famille === "alignes") return [rep, l(pointL("A", e.A)), t(", "), l(pointL("B", e.B)), t(" et "), l(pointL("C", e.C)), t(".")];
  if (e.famille === "parametre") return [rep, l(pointL("A", e.A)), t(", "), l(pointMl("B", e.B, e.axe)), t(", "), l(pointL("C", e.C)), t(" et "), l(pointL("D", e.D)), t(".")];
  return [rep, l(pointL("A", e.A)), t(" et "), l(pointL("B", e.B)), t(".")];
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "vecteurs") return [t("Les vecteurs "), l("\\overrightarrow{AB}"), t(" et "), l("\\overrightarrow{CD}"), t(" sont-ils colinéaires ? Justifie.")];
  if (e.famille === "alignes") return [t("Les points A, B et C sont-ils alignés ? Justifie.")];
  if (e.famille === "parametre") return [t("Quelle valeur faut-il donner à m pour que les vecteurs "), l("\\overrightarrow{AB}"), t(" et "), l("\\overrightarrow{CD}"), t(" soient parallèles ?")];
  return [t("Parmi les vecteurs "), l(e.options.map((o, i) => `\\vec{w_{${i + 1}}}${colL(o)}`).join(",\\ ")), t(", lequel est un vecteur directeur de la droite AB ? Justifie.")];
}

/** Étape « k existe-t-il ? » (v = k·u). */
function etapeK(e: E, nomU: string, u: { x: number; y: number; z: number }, nomV: string, v: { x: number; y: number; z: number }, conclusion: [string, string]): EtapeV {
  const ku = comps(u);
  const kv = comps(v);
  const rapports = AXES.map((ax, i) => (ku[i] === 0 ? (kv[i] === 0 ? `${ax} : 0 = k\\cdot 0` : `${ax} : ${nbL(kv[i])}\\neq k\\cdot 0`) : `\\dfrac{${nbL(kv[i])}}{${nbL(ku[i])}}=${nbL(kv[i] / ku[i])}`));
  const premier = ku.findIndex((c) => c !== 0);
  const k = e.k;
  return {
    id: "k",
    libelle: "Le réel k",
    consigne: [t("Cherche le réel k tel que "), l(`${vecL(nomV)}=k\\,${vecL(nomU)}`), t(", s'il existe.")],
    saisie: {
      type: "existence",
      label: "Réel k",
      labelLatex: "k=",
      placeholder: EX_NOMBRE,
      attendu: k,
      leurres: k !== null ? [[1 / k, `Le rapport est pris à l'envers : on cherche k tel que ${nomV} = k·${nomU}, donc k = composante de ${nomV} ÷ composante de ${nomU}.`], [-k, "Attention au signe de k."]] : [],
      messageNon: "Les trois rapports sont égaux : ce réel k existe.",
      messageOui: "Vérifie les trois composantes : le rapport n'est pas le même pour toutes, la troisième comprise.",
    },
    aide1: { texte: [t("Deux vecteurs sont colinéaires s'il existe un réel k tel que "), l("\\vec{v}=k\\,\\vec{u}"), t(" : le même rapport k pour les trois composantes.")] },
    aide2: { texte: [t("Premier rapport : "), l(rapports[premier]), t(". Vérifie qu'il est le même pour les deux autres composantes.")] },
    reponse: k === null ? [t("k n'existe pas : "), t(conclusion[1])] : [l(`k=${nbL(k)}`), t(` : ${conclusion[0]}`)],
    recap: k === null ? [t("k n'existe pas")] : [l(`${vecL(nomV)}=${nbL(k)}\\,${vecL(nomU)}`)],
    corrige: [
      utilise(undefined, [t("Colinéaires : il existe k tel que "), l(`${vecL(nomV)}=k\\,${vecL(nomU)}`), t(" (même rapport pour les trois composantes).")]),
      calcul(undefined, rapports.map((r) => ligne(r))),
      resultat(undefined, k === null ? [t("Les rapports ne sont pas tous égaux : k n'existe pas, "), t(conclusion[1])] : [l(`${vecL(nomV)}=${nbL(k)}\\,${vecL(nomU)}`), t(` : ${conclusion[0]}`)]),
      piege(undefined, [t("Dans l'espace, il faut vérifier les trois composantes : deux rapports égaux ne suffisent pas.")]),
    ],
  };
}

export function etapesCO(e: E): EtapeV[] {
  if (e.famille === "vecteurs")
    return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeComposantes("cd", "C", e.C, "D", e.D), etapeK(e, "AB", AB(e), "CD", CD(e), ["les vecteurs sont colinéaires.", "les vecteurs ne sont pas colinéaires."])];
  if (e.famille === "alignes")
    return [etapeComposantes("ab", "A", e.A, "B", e.B), etapeComposantes("ac", "A", e.A, "C", e.C), etapeK(e, "AB", AB(e), "AC", AC(e), ["les points A, B et C sont alignés.", "les points A, B et C ne sont pas alignés."])];
  if (e.famille === "parametre") {
    const cd = comps(CD(e));
    const a = comps(e.A);
    const b = comps(e.B);
    const connu = [0, 1, 2].find((i) => i !== e.axe)!;
    const k = e.k!;
    const abL = `\\overrightarrow{AB}\\begin{pmatrix}${[0, 1, 2].map((i) => (i === e.axe ? `m-${qp(a[i])}` : nbL(b[i] - a[i]))).join("\\\\")}\\end{pmatrix}`;
    const lignesK = [0, 1, 2].filter((i) => i !== e.axe).map((i) => `${LETTRES[i]} : ${nbL(b[i] - a[i])}=k\\cdot ${qp(cd[i])}\\ \\Rightarrow\\ k=${nbL(k)}`);
    const s2: EtapeV = {
      id: "k",
      libelle: "Le réel k",
      consigne: [t("On veut "), l("\\overrightarrow{AB}=k\\,\\overrightarrow{CD}"), t(". Calcule k à l'aide des deux composantes connues de "), l("\\overrightarrow{AB}"), t(".")],
      saisie: {
        type: "nombres",
        champs: [{ label: "Réel k", labelLatex: "k=", placeholder: EX_NOMBRE, attendu: k }],
        candidats: [{ valeurs: [1 / k], message: "Le rapport est pris à l'envers : k = composante de AB ÷ composante de CD." }],
      },
      aide1: { texte: [t("Écris les composantes de "), l("\\overrightarrow{AB}"), t(" (l'une contient m), puis l'égalité "), l("\\overrightarrow{AB}=k\\,\\overrightarrow{CD}"), t(" composante par composante.")] },
      aide2: { texte: [t("Avec la composante "), l(LETTRES[connu]), t(" : "), l(`${nbL(b[connu] - a[connu])}=k\\cdot ${qp(cd[connu])}`), t(".")] },
      reponse: [l(`k=${nbL(k)}`)],
      recap: [l(`k=${nbL(k)}`)],
      corrige: [
        utilise(undefined, [l(abL), t(" ; parallèles : "), l("\\overrightarrow{AB}=k\\,\\overrightarrow{CD}"), t(".")]),
        calcul(undefined, lignesK.map((x) => ligne(x))),
        resultat(undefined, [l(`k=${nbL(k)}`), t(" (les deux composantes connues donnent le même k).")]),
      ],
    };
    const s3: EtapeV = {
      id: "m",
      libelle: "La valeur de m",
      consigne: [t("Calcule m.")],
      saisie: {
        type: "nombres",
        champs: [{ label: "Valeur de m", labelLatex: "m=", placeholder: EX_NOMBRE, attendu: e.m }],
        candidats: [
          { valeurs: [k * cd[e.axe]], message: "Ce nombre est la composante de AB. Or cette composante vaut m moins la coordonnée de A : ajoute encore cette coordonnée." },
          { valeurs: [a[e.axe] - k * cd[e.axe]], message: "Attention au signe : m − (coordonnée de A) = k × (composante de CD)." },
        ],
      },
      aide1: { texte: [t("Écris l'égalité "), l("\\overrightarrow{AB}=k\\,\\overrightarrow{CD}"), t(" pour la composante qui contient m, avec la valeur de k trouvée.")] },
      aide2: { texte: [l(`m-${qp(a[e.axe])}=${nbL(k)}\\cdot ${qp(cd[e.axe])}`), t(" : il reste à résoudre cette équation.")] },
      reponse: [l(`m=${nbL(e.m)}`)],
      recap: [l(`m=${nbL(e.m)}`)],
      corrige: [
        calcul(undefined, [ligne(`m-${qp(a[e.axe])}=${nbL(k)}\\cdot ${qp(cd[e.axe])}`, `composante ${LETTRES[e.axe]}`), ligne(`m-${qp(a[e.axe])}=${nbL(k * cd[e.axe])}`), ligne(`m=${nbL(e.m)}`)]),
        resultat(undefined, [l(`m=${nbL(e.m)}`)]),
        piege(undefined, [t("La composante de AB est m moins la coordonnée de A, pas m.")]),
      ],
    };
    return [etapeComposantes("cd", "C", e.C, "D", e.D), s2, s3];
  }
  // directeur
  const u = AB(e);
  const s2: EtapeV = {
    id: "choix",
    libelle: "Le vecteur directeur",
    consigne: [t("Lequel de ces vecteurs est un vecteur directeur de la droite AB ?")],
    saisie: {
      type: "choix",
      options: e.options.map((o, i) => ({ id: `w${i + 1}`, fragments: [l(`\\vec{w_{${i + 1}}}${colL(o)}`)] })),
      bonne: `w${e.bonne + 1}`,
      messages: Object.fromEntries(
        e.options.map((o, i) => {
          const r = comps(o).map((c, j) => (comps(u)[j] === 0 ? null : c / comps(u)[j]));
          const memes = r.filter((x) => x !== null && r.find((y) => y !== null) !== undefined && proche(x, r.find((y) => y !== null) as number)).length;
          return [`w${i + 1}`, memes >= 2 ? "Deux rapports sont égaux, mais pas le troisième : ce vecteur n'est pas colinéaire à AB." : "Les rapports des composantes ne sont pas égaux : ce vecteur n'est pas colinéaire à AB."];
        }),
      ),
      explication: `Seul w${e.bonne + 1} est colinéaire au vecteur AB.`,
    },
    aide1: { texte: [t("Un vecteur directeur de la droite AB est un vecteur non nul colinéaire à "), l("\\overrightarrow{AB}"), t(" : ses composantes sont celles de AB multipliées par un même réel k.")] },
    aide2: { texte: [t("Pour chaque vecteur, calcule les trois rapports avec les composantes de "), l(`\\overrightarrow{AB}${colL(u)}`), t(" : ils doivent être égaux.")] },
    reponse: [l(`\\vec{w_{${e.bonne + 1}}}=${nbL(e.k!)}\\,\\overrightarrow{AB}`)],
    recap: [l(`\\vec{w_{${e.bonne + 1}}}`)],
    corrige: [
      utilise(undefined, [t("Vecteur directeur de AB : un vecteur non nul colinéaire à "), l(`\\overrightarrow{AB}${colL(u)}`), t(".")]),
      calcul(undefined, [ligne(`\\vec{w_{${e.bonne + 1}}}${colL(e.options[e.bonne])}=${nbL(e.k!)}\\,${colL(u)}`, "même rapport pour les trois composantes")]),
      resultat(undefined, [l(`\\vec{w_{${e.bonne + 1}}}`), t(" est un vecteur directeur de la droite AB.")]),
      piege(undefined, [t("Un vecteur dont seules deux composantes sont proportionnelles n'est pas colinéaire.")]),
    ],
  };
  return [etapeComposantes("ab", "A", e.A, "B", e.B), s2];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "vecteurs") return e.k === null ? [t("Non : aucun réel k ne convient pour les trois composantes.")] : [l(`\\overrightarrow{CD}=${nbL(e.k)}\\,\\overrightarrow{AB}`), t(" : colinéaires.")];
  if (e.famille === "alignes") return e.k === null ? [t("Non : A, B et C ne sont pas alignés.")] : [l(`\\overrightarrow{AC}=${nbL(e.k)}\\,\\overrightarrow{AB}`), t(" : A, B et C sont alignés.")];
  if (e.famille === "parametre") return [l(`m=${nbL(e.m)}`)];
  return [l(`\\vec{w_{${e.bonne + 1}}}`)];
}
void ILLISIBLE;
