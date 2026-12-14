// Copie 6e (4h) de `5e-6h/generateurs56/tracesPlan/etapes.ts` (64gen48 ← 56gen158, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import type { EtapeA } from "../../../5e-6h/generateurs56/communAnalytique/etapes";
import { EX_COMPOSANTE, etapeAppartientPlan, etapeEquationPlan } from "../../../5e-6h/generateurs56/communAnalytique/briques";
import { COULEURS_PLANS, figureRepereA } from "../../../5e-6h/generateurs56/communAnalytique/figure";
import type { V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { AXES, combinaisonVarL, comps, eqPlanL, l, nbL, pointL, qp, t, tripletL, v3 } from "../../../5e-6h/generateurs56/communAnalytique";
import type { ExerciceTP64 } from "./index";

/** Couche C de `64gen48`. */
type E = ExerciceTP64;
const NOMS = ["A", "B", "C"];
const AXE_NOM = ["Ox", "Oy", "Oz"];
/** Plans du repère, notation du manuel 4h (« le plan xOy »). */
const PLAN_NOM = ["yOz", "xOz", "xOy"];
const surAxe = (i: number, v: number): V3 => v3(i === 0 ? v : 0, i === 1 ? v : 0, i === 2 ? v : 0);

/** Le plan dessiné par ses traces : triangle (trois points sur les axes), parallélogramme (plan parallèle à un axe) ou
 * morceau de plan parallèle à un plan du repère. */
export function figureTraces(e: E, toutesGraduations = false): string {
  const inter = e.inter;
  const pos = inter.map((p) => Math.max(2.4, (p ?? 0) + 0.4));
  const neg = inter.map((p) => Math.max(0.6, -(p ?? 0) + 0.6));
  const presents = [0, 1, 2].filter((i) => inter[i] !== null);
  let pts: V3[];
  if (presents.length === 3) pts = presents.map((i) => surAxe(i, inter[i]!));
  else if (presents.length === 2) {
    const j = [0, 1, 2].find((i) => inter[i] === null)!;
    const h = 3;
    pos[j] = Math.max(pos[j], 3.4);
    const [a, b] = presents.map((i) => surAxe(i, inter[i]!));
    const dec = surAxe(j, h);
    pts = [a, b, v3(b.x + dec.x, b.y + dec.y, b.z + dec.z), v3(a.x + dec.x, a.y + dec.y, a.z + dec.z)];
  } else {
    const i = presents[0];
    const [a, b] = [0, 1, 2].filter((x) => x !== i);
    pos[a] = Math.max(pos[a], 3.4);
    pos[b] = Math.max(pos[b], 3.4);
    const coin = (s: number, w: number) => {
      const q = [0, 0, 0];
      q[i] = inter[i]!;
      q[a] = s;
      q[b] = w;
      return v3(q[0], q[1], q[2]);
    };
    pts = [coin(0, 0), coin(3, 0), coin(3, 3), coin(0, 3)];
  }
  return figureRepereA({
    axes: [pos[0], pos[1], pos[2]],
    negatifs: [neg[0], neg[1], neg[2]],
    plans: [{ pts, couleur: COULEURS_PLANS[0], nom: "π" }],
    points: presents.map((i) => ({ nom: NOMS[i], p: surAxe(i, inter[i]!), couleur: "#c2255c", dx: i === 1 ? 4 : -14, dy: i === 1 ? -14 : i === 2 ? 2 : 10 })),
    aria: "Le plan π représenté par ses traces sur les plans du repère",
    toutesGraduations,
  });
}

export function donnees(e: E): Frag[] {
  const rep = t("Dans un repère orthonormé de l'espace, ");
  if (e.famille === "associer") return [rep, t("on a dessiné un plan π par ses traces sur les plans du repère (fig.).")];
  if (e.famille === "depuisTraces") return [rep, t("le plan π coupe les trois axes aux points "), l(pointL("A", surAxe(0, e.inter[0]!))), t(", "), l(pointL("B", surAxe(1, e.inter[1]!))), t(" et "), l(pointL("C", surAxe(2, e.inter[2]!))), t(". On donne aussi le point "), l(pointL("D", e.D)), t(".")];
  return [rep, t("on donne le plan "), l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(".")];
}

export function figurePapier(e: E): string | null {
  if (e.famille === "associer") return figureTraces(e, true);
  return e.famille === "depuisTraces" ? figureTraces(e) : null;
}

export function consignePapier(e: E): Frag[] {
  if (e.famille === "depuisTraces") return [t("Écris une équation cartésienne de π, puis dis si D appartient à π. Justifie.")];
  if (e.famille === "associer") return [t("Quelle équation caractérise ce plan ? Justifie à l'aide des points où il coupe les axes.")];
  return [t(`Détermine les points où π coupe les axes (s'ils existent), puis des équations cartésiennes de la trace de π sur le plan ${PLAN_NOM[e.k]}. Représente π.`)];
}

function etapeAxe(e: E, i: number): EtapeA {
  const a = comps(e.plan.n)[i];
  const p = e.inter[i];
  const autres = AXES.filter((_, j) => j !== i);
  const reduite = `${a === 0 ? "0" : combinaisonVarL([i === 0 ? a : 0, i === 1 ? a : 0, i === 2 ? a : 0])}=${nbL(e.plan.d)}`;
  return {
    id: `axe${i}`,
    libelle: `Sur l'axe ${AXE_NOM[i]}`,
    consigne: [t(`Le plan π coupe-t-il l'axe ${AXE_NOM[i]} ? Si oui, calcule la coordonnée ${AXES[i]} du point d'intersection ${NOMS[i]}.`)],
    saisie: {
      type: "existence",
      label: `Coordonnée ${AXES[i]} du point ${NOMS[i]}`,
      labelLatex: `${AXES[i]}_{${NOMS[i]}}=`,
      placeholder: EX_COMPOSANTE,
      attendu: p,
      leurres: p !== null ? [[-p, "Attention au signe : divise le second membre par le coefficient, signe compris."], [e.plan.d * a, "Il faut diviser le second membre par le coefficient, pas multiplier."]] : [],
      messageNon: `Le coefficient de ${AXES[i]} n'est pas nul : en posant ${autres.join(" = ")} = 0, l'équation a une solution.`,
      messageOui: `Le coefficient de ${AXES[i]} est nul : en posant ${autres.join(" = ")} = 0, on obtient 0 = ${nbT(e.plan.d)}, impossible. Le plan est parallèle à l'axe ${AXE_NOM[i]}.`,
    },
    aide1: { texte: [t(`Un point de l'axe ${AXE_NOM[i]} a ses deux autres coordonnées nulles : ${autres.join(" = ")} = 0. Remplace-les dans l'équation de π.`)] },
    aide2: { texte: [t("Il reste "), l(reduite), t(a === 0 ? " : cette équation a-t-elle une solution ?" : ` : résous en ${AXES[i]}.`)] },
    reponse: p === null ? [t(`π ne coupe pas l'axe ${AXE_NOM[i]} (il lui est parallèle).`)] : [l(pointL(NOMS[i], surAxe(i, p)))],
    recap: p === null ? [t(`π ∥ ${AXE_NOM[i]}`)] : [l(pointL(NOMS[i], surAxe(i, p)))],
    corrige: [
      utilise(undefined, [t(`Sur l'axe ${AXE_NOM[i]} : ${autres.join(" = ")} = 0.`)]),
      calcul(undefined, p === null ? [ligne(`0\\cdot ${AXES[i]}=${nbL(e.plan.d)}`, "impossible")] : [ligne(reduite), ligne(`${AXES[i]}=${nbL(p)}`)]),
      resultat(undefined, p === null ? [t(`Aucun point d'intersection : π est parallèle à l'axe ${AXE_NOM[i]}.`)] : [l(pointL(NOMS[i], surAxe(i, p)))]),
    ],
  };
}

function etapeTrace(e: E): EtapeA {
  const k = e.k;
  const n = comps(e.plan.n).map((c, i) => (i === k ? 0 : c));
  const sys = `\\begin{cases}${AXES[k]}=0\\\\${combinaisonVarL(n)}=${nbL(e.plan.d)}\\end{cases}`;
  return {
    id: "trace",
    libelle: `Trace sur ${PLAN_NOM[k]}`,
    consigne: [t(`Écris des équations cartésiennes de la trace de π sur le plan ${PLAN_NOM[k]} (la droite d'intersection) : deux équations, une par case.`)],
    saisie: { type: "droiteCart", A: e.A, u: e.u, placeholders: ["ex : (x − 13)/2 = (y + 7)/5", "ex : 11x + 13z = 200"] },
    aide1: { texte: [t("La trace est l'intersection de π et du plan du repère : ses points vérifient les deux équations.")] },
    aide2: { texte: [t(`Le plan ${PLAN_NOM[k]} a pour équation ${AXES[k]} = 0 ; remplace ${AXES[k]} par 0 dans l'équation de π.`)] },
    reponse: [l(sys)],
    recap: [l(sys)],
    corrige: [
      utilise(undefined, [t(`Trace sur ${PLAN_NOM[k]} : ${AXES[k]} = 0 et l'équation de π.`)]),
      resultat(undefined, [l(sys)]),
      piege(undefined, [t(`Une seule équation (${AXES[k]} remplacé par 0) décrirait un plan de l'espace : il faut aussi ${AXES[k]} = 0.`)]),
      { label: "Figure", fragments: [t("Le plan π représenté par ses traces :")], figureHtml: figureTraces(e) },
    ],
  };
}

/** `associer` (ex. 13) : l'équation du plan dessiné, choix parmi quatre. */
function etapeAssocier(e: E): EtapeA {
  const presents = [0, 1, 2].filter((i) => e.inter[i] !== null);
  const verif = presents.map((i) => {
    const P = surAxe(i, e.inter[i]!);
    const c = comps(e.plan.n)[i];
    return ligne(`${NOMS[i]}${tripletL(P)}\\ :\\ ${c === 1 ? "" : `${nbL(c)}\\cdot `}${qp(e.inter[i]!)}=${nbL(e.plan.d)}`);
  });
  const message = (o: { n: V3; d: number }): string => {
    if (comps(o.n).every((c, i) => (c === 0) === (e.inter[i] === null)) && o.d * e.plan.d < 0) return "Ce plan coupe les axes du côté négatif : remplace les coordonnées d'un point d'intersection dans cette équation, elle n'est pas vérifiée.";
    if (Math.abs(o.d) === 1 && e.plan.d !== 1 && comps(o.n).every((c, i) => c === (e.inter[i] ?? 0))) return "Les nombres lus sur les axes ne sont pas les coefficients : le point (p ; 0 ; 0) doit vérifier l'équation, c'est x/p qui vaut 1.";
    return "Lis les graduations : x se lit sur l'axe qui vient vers toi (en bas à gauche), y vers la droite, z vers le haut ; chaque point d'intersection doit vérifier l'équation.";
  };
  return {
    id: "equation",
    libelle: "L'équation",
    consigne: [t("Quelle équation caractérise le plan dessiné ?")],
    saisie: {
      type: "choix",
      options: e.options.map((o, i) => ({ id: `o${i}`, fragments: [l(eqPlanL(o))] })),
      bonne: `o${e.bonne}`,
      messages: Object.fromEntries(e.options.map((o, i) => [`o${i}`, message(o)])),
      explication: "Les points où le plan coupe les axes vérifient cette équation, et elle seule.",
    },
    aide1: { texte: [t("Repère sur la figure les points où le plan coupe les axes. Un point de l'axe Ox a y = z = 0 : il vérifie l'équation du plan (de même sur Oy et Oz). Un axe que le plan ne coupe pas correspond à un coefficient nul.")] },
    aide2: { texte: [t("Pour chaque équation proposée, pose y = z = 0 : tu obtiens l'abscisse du point sur Ox. Compare-la à la figure, puis fais de même sur Oy et Oz.")] },
    reponse: [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)],
    recap: [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)],
    corrige: [
      utilise(undefined, [t("Les points d'intersection avec les axes, lus sur la figure, vérifient l'équation du plan" + (presents.length < 3 ? " ; un axe parallèle au plan donne un coefficient nul." : "."))]),
      calcul(undefined, verif),
      resultat(undefined, [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)]),
      piege(undefined, [t("Les nombres lus sur les axes ne sont pas les coefficients de x, y et z (c'est x/p + y/q + z/r = 1).")]),
    ],
  };
}

export function etapesTP64(e: E): EtapeA[] {
  if (e.famille === "associer") return [etapeAssocier(e)];
  if (e.famille === "axes") return [etapeAxe(e, 0), etapeAxe(e, 1), etapeAxe(e, 2), etapeTrace(e)];
  const [p, q, r] = e.inter as number[];
  const segL = `\\dfrac{x}{${nbL(p)}}+\\dfrac{y}{${nbL(q)}}+\\dfrac{z}{${nbL(r)}}=1`;
  const eqn = etapeEquationPlan("cart", "\\pi", e.plan, {
    aide1: [t("Trois points non alignés : tu peux calculer deux vecteurs directeurs et un vecteur normal. Plus vite : vérifie que les trois points satisfont une équation de la forme")],
    aide1Latex: "\\dfrac{x}{p}+\\dfrac{y}{q}+\\dfrac{z}{r}=1",
    aide2: [t("Ici, les points d'intersection sont A, B et C sur les axes : lis p, q et r dans leurs coordonnées.")],
    utilise: [t("Le plan qui coupe les axes en (p ; 0 ; 0), (0 ; q ; 0), (0 ; 0 ; r) a pour équation "), l("\\dfrac{x}{p}+\\dfrac{y}{q}+\\dfrac{z}{r}=1"), t(".")],
    calculs: [segL, eqPlanL(e.plan)],
    leurres: [[{ n: v3(p, q, r), d: 1 }, "Les fractions sont à l'envers : c'est x/p (et non p·x) qui vaut 1 au point (p ; 0 ; 0)."]],
    piege: [t("Le second membre vaut 1 ; les points sur les axes vérifient l'équation (contrôle).")],
  });
  return [{ ...eqn, corrige: [...eqn.corrige, { label: "Figure", fragments: [t("Le plan π et ses traces :")], figureHtml: figureTraces(e) }] }, etapeAppartientPlan(e.plan, e.D, e.dansPlan)];
}

export function reponseBreve(e: E): Frag[] {
  if (e.famille === "associer") return [l(`\\pi\\equiv ${eqPlanL(e.plan)}`)];
  if (e.famille === "depuisTraces") return [l(`\\pi\\equiv ${eqPlanL(e.plan)}`), t(e.dansPlan ? " ; D ∈ π." : " ; D ∉ π.")];
  const pts: Frag[] = [];
  e.inter.forEach((p, i) => {
    pts.push(p === null ? t(`pas de point sur ${AXE_NOM[i]}`) : l(pointL(NOMS[i], surAxe(i, p))));
    pts.push(t(" ; "));
  });
  const n = comps(e.plan.n).map((c, i) => (i === e.k ? 0 : c));
  return [...pts, t(`trace sur ${PLAN_NOM[e.k]} : `), l(`\\begin{cases}${AXES[e.k]}=0\\\\${combinaisonVarL(n)}=${nbL(e.plan.d)}\\end{cases}`)];
}
const nbT = (x: number) => `${x}`.replace("-", "−");
