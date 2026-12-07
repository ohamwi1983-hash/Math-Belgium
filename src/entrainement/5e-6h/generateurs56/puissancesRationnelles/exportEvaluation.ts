import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePuissances } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePuissances } from "./index";
import type { PhasePuissances } from "./format";
import { affirmationDe, reponse } from "./format";
import { DEFINITION_PUISSANCES } from "./definition";

/**
 * Adaptateur papier de `56gen102` « Puissances à exposant rationnel et radicaux ». Énoncé papier = les données + UNE
 * consigne (écrans = étapes du corrigé) ; regroupable (variantes `calculer`, `deriver`, `ecrire`).
 */

type E = ExercicePuissances;

function donneesPapier(e: E): Frag[] {
  if (e.variante === "vraiFaux") {
    const [a, b] = e.affirmations!;
    const f = (x: typeof a): Frag[] => [lx(x.pourTout === "reel" ? "\\forall a\\in\\mathbb{R}" : "\\forall a>0"), tx(" : "), lx(x.egaliteL)];
    return [tx("On considère les deux égalités suivantes : (1) "), ...f(a), tx(" ; (2) "), ...f(b), tx(".")];
  }
  return DEFINITION_PUISSANCES.consigneGenerale(e);
}

function consignePapier(e: E): Frag[] {
  switch (e.variante) {
    case "calculer":
      return [tx("Calcule la valeur exacte de "), lx("A"), tx(" sans calculatrice, en l'écrivant d'abord comme une puissance d'un nombre entier.")];
    case "ecrire":
      return [tx("Écris "), lx("f(x)"), tx(" sous la forme d'une puissance de "), lx("x"), tx(", puis écris "), lx("g(x)"), tx(" avec un radical.")];
    case "deriver":
      return [tx("Écris "), lx("f(x)"), tx(" avec une puissance de "), lx("x"), tx(", puis calcule "), lx("f'(x)"), tx(".")];
    case "vraiFaux":
      return [tx("Ces égalités sont-elles vraies ou fausses ? Justifie.")];
  }
}

const reponseBreve = (e: E): Frag[] => {
  const ph = DEFINITION_PUISSANCES.phases(e);
  return [...reponse(e, ph[0]), tx(" ; "), ...reponse(e, ph[1])];
};

export const adaptateurEvaluationPuissances = adaptateurEcrans56<E, PhasePuissances>({
  def: DEFINITION_PUISSANCES,
  titreDocument: "Puissances à exposant rationnel — Évaluation",
  nomFichierBase: "puissances-exposant-rationnel",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePuissances,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: reponse(e, p) }),
  erreursFrequentes: (e) => {
    switch (e.variante) {
      case "calculer":
        return [
          { description: [tx("Exposants multipliés au lieu d'être additionnés (ou l'inverse)")], cout: "−1" },
          { description: [tx("Exposant négatif traduit par un nombre négatif")], cout: "−1" },
        ];
      case "ecrire":
        return [{ description: [tx("Indice de la racine et puissance échangés")], cout: "−1" }, { description: [tx("Signe de l'exposant oublié (inverse)")], cout: "−1" }];
      case "deriver":
        return [{ description: [tx("Facteur "), lx("r"), tx(" oublié dans "), lx("\\left(x^{r}\\right)'=r\\,x^{r-1}")], cout: "−1" }, { description: [tx("Exposant "), lx("r+1"), tx(" au lieu de "), lx("r-1")], cout: "−1" }];
      case "vraiFaux":
        return [{ description: [tx("Réponse sans justification (contre-exemple ou règle)")], cout: "−1" }];
    }
  },
  reponsesAcceptees: (e) =>
    e.variante === "deriver" || e.variante === "ecrire"
      ? [[tx("Toute écriture équivalente : puissance ou radical, coefficient simplifié ou non")]]
      : e.variante === "calculer"
        ? [[tx("Valeur exacte (entier, fraction ou décimal exact)")]]
        : [[tx("Faux justifié par un contre-exemple numérique ; vrai justifié par la règle")]],
  // Calculer : méthode imposée ; vrai / faux : choisir la règle ; piège seulement dans les données (exposant négatif,
  // valeur absolue d'une racine d'indice pair).
  criteres: (e) => {
    if (e.variante === "vraiFaux") {
      const piege = e.affirmations!.some((a) => a.theme === "valeurAbsolue") ? 1 : 0;
      return { methode: 1, piege, nombres: 0, sansCharge: true };
    }
    if (e.variante === "calculer") return { methode: 0, piege: e.calcul!.r < 0 ? 1 : 0, nombres: 0 };
    if (e.variante === "deriver") return { methode: 0, piege: e.deriver!.forme === "inverse" ? 1 : 0, nombres: 0 };
    return { methode: 0, piege: e.ecrire!.s.n < 0 || e.ecrire!.forme === "inverse" ? 1 : 0, nombres: 0 };
  },
  // La Casio Graph Math+ donne directement la valeur exacte de A (fraction) : `exacte` pour `calculer` seulement.
  profil: (e) => ({ casParticulier: null, forme: e.variante === "calculer" ? `calculer|${e.calcul!.forme}` : e.variante === "vraiFaux" ? `vraiFaux|${affirmationDe(e, "vf1").theme}` : e.variante, ...(e.variante === "calculer" ? { calcul: "exacte" as const } : {}) }),
});
