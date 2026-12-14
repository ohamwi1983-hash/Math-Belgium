import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { calcul, ligne, piege, resultat, utilise, verification } from "../../../export/corrigeTableau";
import type { EtapeS } from "../communSystemes";
import { champN, combinaisonL, equationL, l, lireEquationPlan, proportionnels, q, saisieEquationPlan, saisieNombres, signe, t, VARS3 } from "../communSystemes";
import type { ExercicePL } from "./index";
import { normale } from "./index";

type E = ExercicePL;
const pt = (n: string, p: number[]) => `${n}(${p.join("\\,;")})`.replace(/\\,;-/g, "\\,;-");
const col = (u: number[]) => `\\begin{pmatrix}${u.join("\\\\")}\\end{pmatrix}`;
const B = (e: E) => e.A.map((x, i) => x + e.u[i]);
const Cp = (e: E) => e.A.map((x, i) => x + e.v[i]);
const diff = (v: string, a: number) => (a === 0 ? v : `${v}${a < 0 ? "+" : "-"}${Math.abs(a)}`);
export const determinantPlanL = (e: E) => `\\begin{vmatrix}${VARS3.map((v, i) => `${diff(v, e.A[i])}&${e.u[i]}&${e.v[i]}`).join("\\\\")}\\end{vmatrix}`;
const nomU = (e: E) => (e.famille === "troisPoints" ? "\\overrightarrow{AB}" : "\\vec{u}");
const nomV = (e: E) => (e.famille === "troisPoints" ? "\\overrightarrow{AC}" : "\\vec{v}");
export const dPlan = (e: E) => normale(e.u, e.v).reduce((s, x, i) => s + x * e.A[i], 0);

/** Exemple d'équation lisible et FAUSSE pour l'instance. */
export function exempleEquation(e: E): string {
  const n = normale(e.u, e.v);
  const att = [...n, dPlan(e)].map((x) => q(x));
  for (const ex of ["3x − 7y + 11z = 13", "5x + 9y − 2z = 17", "2x − 11y + z = 19"]) {
    const lu = lireEquationPlan(ex);
    if (lu && !proportionnels(lu, att)) return `ex : ${ex}`;
  }
  return "ex : 13x + y − 17z = 23";
}

export function donnees(e: E): Frag[] {
  if (e.famille === "troisPoints") return [t("Dans un repère de l'espace, on donne les points "), l(pt("A", e.A)), t(", "), l(pt("B", B(e))), t(" et "), l(pt("C", Cp(e))), t(", non alignés.")];
  return [t("Dans un repère de l'espace, le plan π comprend le point "), l(pt("A", e.A)), t(" et a pour vecteurs directeurs "), l(`\\vec{u}${col(e.u)}`), t(" et "), l(`\\vec{v}${col(e.v)}`), t(".")];
}
export function consignePapier(e: E): Frag[] {
  return [t(`Écris une équation cartésienne du plan ${e.famille === "troisPoints" ? "π = (ABC)" : "π"} à l'aide d'un déterminant, sous la forme ax + by + cz = d.`)];
}

function etapeVecteur(e: E, nom: "B" | "C"): EtapeS {
  const w = nom === "B" ? e.u : e.v;
  const P = nom === "B" ? B(e) : Cp(e);
  const lab = (a: string) => `${a}_{\\overrightarrow{A${nom}}}=`;
  return {
    id: `A${nom}`,
    libelle: `Vecteur A${nom}`,
    consigne: [t("Calcule les composantes du vecteur directeur "), l(`\\overrightarrow{A${nom}}`), t(".")],
    ...saisieNombres(
      VARS3.map((a, i) => champN(lab(a), w[i], "ex : 13/7", `composante ${a} de A${nom}`, [[-w[i], `On calcule ${nom} − A (extrémité moins origine), pas A − ${nom}.`]])),
      { enLigne: true },
    ),
    aide1: { texte: [t("Composantes de "), l(`\\overrightarrow{A${nom}}`), t(" : coordonnées de " + nom + " moins coordonnées de A.")] },
    aide2: { texte: [l(`x_{\\overrightarrow{A${nom}}}=x_${nom}-x_A=${P[0]}-${signe(e.A[0])}`), t(" ; de même pour y et z.")] },
    reponse: [l(`\\overrightarrow{A${nom}}${col(w)}`)],
    recap: [l(`\\overrightarrow{A${nom}}${col(w)}`)],
    corrige: [calcul(undefined, VARS3.map((a, i) => ligne(`${a}_${nom}-${a}_A=${P[i]}-${signe(e.A[i])}=${w[i]}`)), [l(`\\overrightarrow{A${nom}}`), t(" :")])],
  };
}

export function etapesPL(e: E): EtapeS[] {
  const n = normale(e.u, e.v);
  const d = dPlan(e);
  const [u, v] = [e.u, e.v];
  const mineurs = [`${signe(u[1])}\\cdot ${signe(v[2])}-${signe(u[2])}\\cdot ${signe(v[1])}`, `${signe(u[0])}\\cdot ${signe(v[2])}-${signe(u[2])}\\cdot ${signe(v[0])}`, `${signe(u[0])}\\cdot ${signe(v[1])}-${signe(u[1])}\\cdot ${signe(v[0])}`];
  const sAbc: EtapeS = {
    id: "abc",
    libelle: "Cofacteurs a, b, c",
    consigne: [t("Le plan est "), l(`\\pi\\equiv${determinantPlanL(e)}=0`), t(". Développe ce déterminant selon la première colonne : il s'écrit "), l(`a(${diff("x", e.A[0])})+b(${diff("y", e.A[1])})+c(${diff("z", e.A[2])})`), t(". Calcule a, b et c.")],
    ...saisieNombres(
      [
        champN("a=", n[0], "ex : 37", "a"),
        champN("b=", n[1], "ex : 37", "b", [[-n[1], "Le cofacteur du terme de la 2ᵉ ligne, 1ʳᵉ colonne porte le signe (−1)^(2+1) = −1."]]),
        champN("c=", n[2], "ex : 37", "c"),
      ],
      { enLigne: true },
    ),
    aide1: { texte: [t("a, b, c sont les cofacteurs des termes de la première colonne : mineur avec le signe du damier "), l("+,\\,-,\\,+"), t(".")] },
    aide2: { texte: [t("Mineurs à calculer : "), l(mineurs.join("\\;;\\;")), t(" ; le deuxième change de signe.")] },
    reponse: [l(`a=${n[0]}\\,;\\;b=${n[1]}\\,;\\;c=${n[2]}`)],
    recap: [l(`${combinaisonL(n, [`(${diff("x", e.A[0])})`, `(${diff("y", e.A[1])})`, `(${diff("z", e.A[2])})`])}=0`)],
    corrige: [
      utilise(undefined, [t(`P(x ; y ; z) ∈ π ⇔ ${"AP"} est une combinaison de `), l(nomU(e)), t(" et "), l(nomV(e)), t(" ⇔ la première colonne est une combinaison des deux autres ⇔ le déterminant est nul.")]),
      calcul(undefined, [
        ligne(`a=+(${mineurs[0]})=${n[0]}`, "cofacteur, ligne 1"),
        ligne(`b=-(${mineurs[1]})=${n[1]}`, "cofacteur, ligne 2 : signe −"),
        ligne(`c=+(${mineurs[2]})=${n[2]}`, "cofacteur, ligne 3"),
      ]),
      resultat(undefined, [l(`\\pi\\equiv ${combinaisonL(n, [`(${diff("x", e.A[0])})`, `(${diff("y", e.A[1])})`, `(${diff("z", e.A[2])})`])}=0`)]),
      piege(undefined, [t("Le cofacteur du terme de la deuxième ligne prend le signe « − ».")]),
    ],
  };
  const ph = exempleEquation(e);
  const sEq: EtapeS = {
    id: "equation",
    libelle: "Équation cartésienne",
    consigne: [t("Écris une équation cartésienne de π sous la forme "), l("ax+by+cz=d"), t(".")],
    ...saisieEquationPlan(
      [...n, d].map((x) => q(x)),
      ph,
      [[[...n, -d].map((x) => q(x)), "Le membre de droite est ax_A + by_A + cz_A : attention au signe en développant a(x − x_A)."]],
    ),
    aide1: { texte: [t("Développe "), l("a(x-x_A)+b(y-y_A)+c(z-z_A)=0"), t(" et passe les nombres à droite : "), l("ax+by+cz=ax_A+by_A+cz_A"), t(".")] },
    aide2: { texte: [l(`d=${n[0]}\\cdot ${signe(e.A[0])}+${signe(n[1])}\\cdot ${signe(e.A[1])}+${signe(n[2])}\\cdot ${signe(e.A[2])}`), t(" ; calcule.")] },
    reponse: [l(`\\pi\\equiv ${equationL(n, VARS3, d)}`)],
    recap: [l(`\\pi\\equiv ${equationL(n, VARS3, d)}`)],
    corrige: [
      calcul(undefined, [ligne(`d=${n[0]}\\cdot ${signe(e.A[0])}+${signe(n[1])}\\cdot ${signe(e.A[1])}+${signe(n[2])}\\cdot ${signe(e.A[2])}`), ligne(`=${d}`)]),
      resultat(undefined, [l(`\\pi\\equiv ${equationL(n, VARS3, d)}`)]),
      verification(undefined, [t(e.famille === "troisPoints" ? "B et C vérifient l'équation :" : "A vérifie l'équation :")], (e.famille === "troisPoints" ? [B(e), Cp(e)] : [e.A]).map((P) => ligne(`${n.map((x, i) => `${signe(x)}\\cdot ${signe(P[i])}`).join("+")}=${d}`))),
      piege(undefined, [t("Une équation de plan n'est pas unique : toute équation proportionnelle est juste.")]),
    ],
  };
  return e.famille === "troisPoints" ? [etapeVecteur(e, "B"), etapeVecteur(e, "C"), sAbc, sEq] : [sAbc, sEq];
}

export function reponseBreve(e: E): Frag[] {
  const et = etapesPL(e);
  return et[et.length - 1].reponse;
}
