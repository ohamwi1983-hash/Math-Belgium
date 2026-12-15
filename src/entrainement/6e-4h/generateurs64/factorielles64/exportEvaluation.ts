// Copie 6e (4h) de `6e-6h/generateurs6e/equationsCombinatoires/exportEvaluation.ts` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { lettreEtape, texte } from "../../../export/corrigeTableau";
import type { Exercice101, Variante101 } from "./core/equationsCombinatoires";
import { phases101 } from "./core/equationsCombinatoires";
import { consigne101, consigneGlobale101, recap101, reponse101 } from "./ui/formatEquationsCombinatoires";
import { CATALOGUE_101, construireAvecVariante101, genererExercice101 } from "./index";
import { correctionDetaillee101 } from "./corrigeDetaille";

/**
 * Adaptateur papier de `64gen72` (copie ajustée de `6gen101`). Énoncé papier = la consigne (« Écris … comme un polynôme
 * en n (sans factorielle), puis déduis-en la valeur de … ») ; les écrans (polynôme, valeur) deviennent les étapes du
 * corrigé. Aucun `calcul` (la touche x! donnerait la valeur sans la méthode : la consigne demande le polynôme), aucun cas
 * particulier, aucun verdict ; `forme` = variante. Pas de regroupement a), b), c) (celui de 6gen101 lit « Résous
 * l'équation … » : il ne s'applique plus).
 */

type E = Exercice101;
const t = texte;
const fr = (x: unknown) => x as FragmentConsigne[];

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: fr(consigneGlobale101(e)), questions: phases101(e).map((p) => ({ consigne: fr(consigne101(e, p)) })) };
}

const reponseBreve = (e: E): FragmentConsigne[] => fr(reponse101(e, "valeur"));

function enoncePapier(e: E): EnoncePapier {
  return { section: { questions: [{ consigne: fr(consigneGlobale101(e)) }] }, etapesParQuestion: [phases101(e).map((_, i) => lettreEtape(i))], reponseBreve: reponseBreve(e) };
}

function construireCorrection(e: E): BlocCorrection[] {
  return [{ type: "paragraphe", fragments: phases101(e).flatMap((p, i) => [t(i > 0 ? " ; " : ""), ...fr(recap101(e, p))]) }];
}

function criteresDifficulte(e: E): CriteresDifficulte {
  // Méthode 0 : procédure du cours (réécrire, simplifier, remplacer n). Piège dans les DONNÉES : le décalage n + s
  // (n n'est pas le nombre du haut) pour un quotient décalé.
  return { ...etapesDuCorrige(correctionDetaillee101(e), []), methode: 0, piege: e.variante === "quotient" && e.s !== 0 ? 1 : 0, nombres: 0 };
}

function bareme(e: E): BaremeExercice {
  return {
    reponseFinale: reponseBreve(e),
    criteres: [
      { sousQuestion: "a", critere: [t("Membre simplifié en polynôme : "), ...fr(reponse101(e, "polynome"))], points: 2 },
      { sousQuestion: "b", critere: [t("Valeur déduite du polynôme : "), ...fr(reponse101(e, "valeur"))], points: 2 },
    ],
    erreursFrequentes: [
      ...(e.variante === "quotient" && e.s !== 0 ? [{ description: [t("n remplacé par le nombre du haut")], cout: "moitié des points de l'étape 2" }] : []),
      ...(e.variante === "combinaison" ? [{ description: [t("Division par 2! oubliée")], cout: "moitié des points des étapes 1 et 2" }] : []),
    ],
    reponsesAcceptees: [[t("Toute écriture équivalente du polynôme (factorisée ou développée)")]],
  };
}

export function profil101(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante };
}

export const adaptateurEvaluation101: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Factorielles — Évaluation",
  nomFichierBase: "factorielles",
  genererInstance: genererExercice101,
  catalogueVariantes: CATALOGUE_101,
  genererInstanceAvecVariante: (id: string) => construireAvecVariante101(id as Variante101),
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetaillee101,
  bareme,
  enoncePapier,
  profilInstance: profil101,
};
