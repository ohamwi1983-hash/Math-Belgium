import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeV } from "../../../5e-6h/generateurs56/communVectorielle/etapes";
import { combinaisonL, comps, EX_NOMBRE, ILLISIBLE, l, nbL, sub, t, v3 } from "../../../5e-6h/generateurs56/communVectorielle";
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import type { ExerciceDC3 } from "./index";
import { coefficients, description } from "./index";

/** Couche C de `64gen35` (copie de `56gen140`). */
type E = ExerciceDC3;
const BASE = ["AB", "AD", "AE"];

const decompL = (c: V3) => combinaisonL([
  [c.x, "AB"],
  [c.y, "AD"],
  [c.z, "AE"],
]);
const solide = (e: E) => (e.scene.cube ? "le cube ABCDEFGH" : "le parallélépipède rectangle ABCDEFGH");

export function donnees(e: E): Frag[] {
  const defs = e.scene.extras.map((n) => `${n} est ${description(e.scene, n)}`).join(", ");
  return [t(`On considère ${solide(e)} (base ABCD ; E, F, G, H au-dessus de A, B, C, D). Sur la figure, ${defs}.`)];
}

export function consignePapier(e: E): Frag[] {
  const v = e.famille === "depuisA" ? `\\overrightarrow{A${e.cibles[0]}}` : `\\overrightarrow{${e.cibles[0]}${e.cibles[1]}}`;
  return [t("Écris le vecteur "), l(v), t(" sous la forme "), l("a\\,\\overrightarrow{AB}+b\\,\\overrightarrow{AD}+c\\,\\overrightarrow{AE}"), t(".")];
}

/** Chemin de A au point, le long des arêtes : morceaux « a·AB », « b·AD », « c·AE » non nuls. */
function cheminL(c: V3): string {
  const morceaux = comps(c)
    .map((k, i) => [k, BASE[i]] as [number, string])
    .filter(([k]) => k !== 0);
  return combinaisonL(morceaux);
}

function etapeDecomp(id: string, nomV: string, c: V3, o: { origine?: [string, string, V3, V3] } = {}): EtapeV {
  const vL = `\\overrightarrow{${nomV}}`;
  const echange = v3(c.y, c.x, c.z);
  const sansDemi = v3(...(comps(c).map((k) => (Math.abs(k) === 0.5 ? Math.sign(k) : k)) as [number, number, number]));
  const candidats = [
    { valeurs: comps(echange), message: "L'ordre est imposé : a devant AB, b devant AD, c devant AE." },
    { valeurs: comps(sansDemi), message: "Un milieu ou un centre de face se trouve à la moitié d'une arête : un coefficient vaut ½." },
  ];
  let corrigeLignes: ReturnType<typeof ligne>[];
  let aide2: Frag[];
  if (o.origine) {
    const [i, j, ci, cj] = o.origine;
    candidats.push({ valeurs: comps(sub(ci, cj)), message: `Attention au sens : ${nomV} = A${j} − A${i}, et non l'inverse.` });
    corrigeLignes = [
      ligne(`${vL}=\\overrightarrow{${i}A}+\\overrightarrow{A${j}}=\\overrightarrow{A${j}}-\\overrightarrow{A${i}}`, "relation de Chasles, en passant par A"),
      ligne(`=\\left(${decompL(cj)}\\right)-\\left(${decompL(ci)}\\right)`, "écrans précédents"),
      ligne(`=${decompL(c)}`, "on regroupe"),
    ];
    aide2 = [t("Passe par A : "), l(`${vL}=\\overrightarrow{A${j}}-\\overrightarrow{A${i}}`), t(", puis soustrais les coefficients trouvés aux écrans précédents.")];
  } else {
    corrigeLignes = [ligne(`${vL}=${cheminL(c)}`, `de A à ${nomV[1]} en suivant des arêtes (Chasles) ; un demi pour la moitié d'une arête`)];
    const premier = comps(c).findIndex((k) => k !== 0);
    aide2 = [t("Pars de A et va vers "), l(nomV[1]), t(" en suivant les arêtes. Par exemple, le premier morceau est "), l(combinaisonL([[comps(c)[premier], BASE[premier]]])), t(".")];
  }
  return {
    id,
    libelle: `Décomposer ${nomV}`,
    consigne: [t("Écris "), l(vL), t(" sous la forme "), l("a\\,\\overrightarrow{AB}+b\\,\\overrightarrow{AD}+c\\,\\overrightarrow{AE}"), t(" (un coefficient peut valoir 0).")],
    saisie: {
      type: "nombres",
      enLigne: true,
      illisible: ILLISIBLE.coefficient,
      champs: [
        { label: "Coefficient a de AB", labelLatex: "a=", placeholder: EX_NOMBRE, attendu: c.x },
        { label: "Coefficient b de AD", labelLatex: "b=", placeholder: EX_NOMBRE, attendu: c.y },
        { label: "Coefficient c de AE", labelLatex: "c=", placeholder: EX_NOMBRE, attendu: c.z },
      ],
      candidats,
    },
    aide1: { texte: [t("Va de l'origine à l'extrémité du vecteur en suivant des chemins parallèles aux arêtes AB, AD et AE (relation de Chasles) : chaque morceau est un multiple de "), l("\\overrightarrow{AB}"), t(", "), l("\\overrightarrow{AD}"), t(" ou "), l("\\overrightarrow{AE}"), t(".")] },
    aide2: { texte: aide2 },
    reponse: [l(`${vL}=${decompL(c)}`)],
    recap: [l(`${vL}=${decompL(c)}`)],
    corrige: [
      utilise(undefined, [t("Relation de Chasles ; un vecteur parallèle à une arête est un multiple de cette arête (½ pour la moitié).")]),
      calcul(undefined, corrigeLignes),
      resultat(undefined, [l(`${vL}=${decompL(c)}`), t(` : a = ${nbL(c.x).replace("{,}", ",")}, b = ${nbL(c.y).replace("{,}", ",")}, c = ${nbL(c.z).replace("{,}", ",")}.`)]),
      piege(undefined, [t("Respecter l'ordre AB, AD, AE ; un vecteur qui ne part pas de A se décompose en passant par A.")]),
    ],
  };
}

export function etapesDC3(e: E): EtapeV[] {
  if (e.famille === "depuisA") {
    const m = e.cibles[0];
    return [etapeDecomp("am", `A${m}`, coefficients(e.scene, m))];
  }
  const [i, j] = e.cibles;
  const ci = coefficients(e.scene, i);
  const cj = coefficients(e.scene, j);
  return [etapeDecomp("ai", `A${i}`, ci), etapeDecomp("aj", `A${j}`, cj), etapeDecomp("ij", `${i}${j}`, sub(cj, ci), { origine: [i, j, ci, cj] })];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesDC3(e);
  return et[et.length - 1].reponse;
}
