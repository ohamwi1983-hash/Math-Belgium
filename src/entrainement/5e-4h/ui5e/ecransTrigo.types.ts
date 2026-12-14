import type { StatutVerification } from "../moteur/statutVerification";
import type { EtapeCorrection } from "../../export/genererFeuilleExercices";
import type { EnsembleReelGuide } from "../core5e/domaineDefinition.types";

/**
 * Contrat commun des générateurs « à écrans » du 5e ch. 2 (lot G de l'audit : 5gen54 φ hors d'un
 * extremum, 5gen55 inéquations, 5gen56 Archimède, 5gen57 relevés réels). Chaque générateur fournit
 * une `DefinitionEcrans` (textes de `ui5e/format….ts`, vérification de `moteur5e/verification….ts`) ;
 * le moteur `moteur5e/sessionEcransTrigo.ts`, l'écran `components5e/EtapeEcransTrigo.tsx` et l'appli
 * `components5e/AppEcransTrigo.tsx` sont partagés. Le papier (`exportEvaluation.ts`) dérive des MÊMES
 * fonctions (consignes, réponses, corrigé).
 */

export type Frag = { type: "texte"; valeur: string } | { type: "latex"; valeur: string };

export const tx = (valeur: string): Frag => ({ type: "texte", valeur });
export const lx = (valeur: string): Frag => ({ type: "latex", valeur });

export interface ChampEcran {
  /** Texte brut (aria-label, fiche « lecture seule » ; étiquette affichée quand `labelLatex` est vide). */
  label: string;
  /** Étiquette en KaTeX, « = » compris (« A = », « \varphi_1 = ») : affichée À GAUCHE du champ, sur la même
   * ligne (`field field-inline`, comme les écrans du professeur). */
  labelLatex?: string;
  /** Unité, écrite DANS l'étiquette à la manière du professeur : « C_t (en €) = », « θ (radians) = » ; jamais
   * doublée quand l'étiquette en texte la contient déjà. */
  unite?: string;
  /** Toujours un EXEMPLE « ex : … », choisi hors des tirages (`.claude/rules/saisie-reponses.md`, A-0.3). */
  placeholder: string;
  /** Aperçu KaTeX en direct au-dessus du champ (saisie d'une expression : 6gen148, 6gen149). */
  apercu?: boolean;
  /** Aperçu KaTeX propre au champ (ensemble, nombre… : 5gen58–5gen60) — `null` : rien d'affiché. */
  apercuLatex?: (texte: string) => string | null;
  /** Rappel de syntaxe en petit texte sous le champ (« Saisie : pi pour π, sqrt(…) pour √… »), comme
   * `EtapeDecompositionFonction` du professeur. Remplace les anciennes rangées de boutons `raccourcis` (supprimées
   * au lot 2 de la saisie : aucune rangée de boutons qui insère ∞ / π / √ dans un champ). */
  aideSaisie?: string;
  /** Façon de saisir la réponse (absente : un champ texte). Chaque façon transmet au moteur UNE chaîne — celle
   * que la vérification lisait déjà quand l'élève la tapait (liste jointe par « ; », « n'existe pas », « +∞ »…) :
   * `diagnostiquer`, `?code=` et papier inchangés. */
  saisie?: SaisieChamp;
}

/**
 * Modes de saisie du professeur ajoutés au socle (lot 2 de la saisie, `.claude/rules/saisie-reponses.md`) :
 * - `liste` : un champ par valeur (« x₁ = », « x₂ = »), « × », « + Ajouter une valeur », précédés au besoin du choix
 *   « Aucune … / Au moins une … » (`EtapeTrouverQ`, `EtapeZeros`) ;
 * - `existence` : « N'existe pas / Existe » puis le champ (`EtapeQuestionComposeeGraphique`, 5gen4) ; un choix
 *   faux clôt l'écran (une tentative sur un choix fermé) quand l'écran n'a que ce champ ;
 * - `limite` : comme 5gen20 — limite finie tapée dans le champ (« ex : 2,5 »), limite infinie choisie par les boutons
 *   « +∞ » / « −∞ », « la limite n'existe pas » en bouton quand c'est une réponse possible.
 */
export type SaisieChamp =
  | {
      type: "liste";
      /** Libellé du bouton d'ajout (défaut « + Ajouter une valeur »). */
      ajouter?: string;
      /** Étiquette KaTeX de la ligne i (0-based) sur n lignes (défaut : « x = », puis « x_{1} = », « x_{2} = »). */
      etiquette?: (i: number, n: number) => string;
      /** Choix préalable « Aucune … » / « Au moins une … » ; `valeur` : chaîne transmise pour « Aucune ». */
      aucune?: { libelle: string; auMoinsUne: string; valeur: string };
      /** Lignes → chaîne transmise (défaut : jointes par « ; »). */
      joindre?: (valeurs: string[]) => string;
    }
  | {
      type: "existence";
      /** Chaîne transmise pour « N'existe pas » (celle que lisait la vérification). */
      valeur: string;
      /** Libellés des deux boutons (défaut « N'existe pas » / « Existe »). */
      nExistePas?: string;
      existe?: string;
    }
  | {
      /** Choix entre quelques boutons POUR CE CHAMP, l'étiquette (KaTeX) au-dessus — comme les lignes « Croissante /
       * Décroissante » de 6gen21 (`EtapeCroissanceGrilleCLog`, une ligne par intervalle, `options-grid-compact`). Un
       * écran à plusieurs champs « boutons » garde les tentatives d'un écran à champs (lot 4 de la saisie). */
      type: "boutons";
      /** `valeur` : chaîne transmise au moteur ; `libelle` : texte du bouton. */
      options: { valeur: string; libelle: string }[];
    }
  | {
      type: "limite";
      /** Bouton « la limite n'existe pas » : chaîne transmise (absent : pas de bouton). */
      nExistePas?: string;
      /** Chaînes transmises pour +∞ / −∞ (défaut « +∞ », « −∞ »). */
      plus?: string;
      moins?: string;
    }
  | {
      /** DÉSIGNER une droite, un plan ou un point en TOUCHANT ses points sur la figure (décision du professeur du
       * 13/12/2026, 5e (6h) « Orthogonalité dans l'espace », 56gen126–129) : A puis G → droite AG ; trois points → plan ;
       * toucher de nouveau = retirer ; « Effacer ». Saisie de secours « AG » dans le champ (frappe jamais bloquée). Chaîne
       * transmise : les noms tels qu'écrits dans le champ (« AG », « BDE »). Les champs « sommets » d'un même écran
       * partagent UNE figure (`figure` du premier), rendue au-dessus d'eux (`components/DesignationSommets.tsx`). */
      type: "sommets";
      nature: NatureDesignation;
      figure: FigureSommets;
    }
  | SaisieMatrice
  | SaisieEnsembleSolutions;

/**
 * GRILLE DE MATRICE (5e (6h), « Géométrie analytique de l'espace », 56gen165–176, 14/12/2026 — ajout pur) : un champ par
 * terme, rangés en lignes et colonnes entre deux grandes parenthèses, une barre verticale avant la colonne des termes
 * indépendants (`barre`) ; composant partagé `entrainement/components/GrilleMatrice.tsx`. Frappe jamais bloquée (seul
 * `normaliserSigneMoins`). Chaîne transmise : les cases, ligne par ligne, jointes par `SEPARATEUR_CASES`
 * (`encoderCases` ⁄ `decoderCases`) ; `null` tant qu'une case est vide.
 */
export interface SaisieMatrice {
  type: "matrice";
  lignes: number;
  colonnes: number;
  /** Barre verticale APRÈS la colonne d'indice `barre - 1` (matrice d'un système : `barre = colonnes - 1`). */
  barre?: number;
  /** Étiquettes KaTeX à gauche des lignes (« L_1 », « L_2 »…) ; absent : aucune. */
  etiquettesLignes?: string[];
  /** Nom des cases pour le lecteur d'écran (« coefficient de x »…), par colonne ; défaut « colonne j ». */
  nomsColonnes?: string[];
  /** Cases DONNÉES (non modifiables), ligne par ligne : `null` = case à remplir. */
  fixes?: (string | null)[][];
}

/**
 * ENSEMBLE DES SOLUTIONS d'un système, construit (jamais tapé en entier — `saisie-reponses.md`, A-6) : boutons « Un seul
 * triplet » ⁄ « Aucune solution » ⁄ « Une infinité, en fonction de λ » ⁄ « … de λ et μ », puis un champ par inconnue
 * (« x = », « y = », « z = ») ; aperçu KaTeX de S. Composant partagé `entrainement/components/EnsembleSolutionsSysteme.tsx`
 * (56gen165–176, 14/12/2026 — ajout pur). Chaîne transmise : `forme` puis les champs, joints par `SEPARATEUR_CASES`
 * (`FORME_VIDE` seul pour « Aucune solution ») ; vérifiée par SUBSTITUTION par le générateur, jamais par le texte.
 */
export interface SaisieEnsembleSolutions {
  type: "ensembleSolutions";
  /** Inconnues en KaTeX (« x », « y », « z » ; « x_1 »…). */
  inconnues: string[];
  /** Formes proposées (dans l'ordre des boutons). */
  formes: FormeEnsembleSolutions[];
  /** Exemple de chaque forme (« ex : 13/7 », « ex : 7 − 13λ »). */
  placeholders: Partial<Record<FormeEnsembleSolutions, string>>;
  /** Aperçu KaTeX de S d'après les champs (`null` : rien — saisie illisible). */
  apercu?: (forme: FormeEnsembleSolutions, champs: string[]) => string | null;
  /** Rappel de syntaxe sous les champs (« λ s'écrit aussi lambda… »). */
  aideSaisie?: string;
  /** Noms KaTeX des deux paramètres dans les boutons de forme (défaut « \\lambda », « \\mu ») — ajout pur du 14/12/2026
   * pour 6e (4h), 64gen49–56 : le manuel 4h écrit r et s. */
  parametres?: [string, string];
}

export type FormeEnsembleSolutions = "unique" | "vide" | "lambda" | "lambdaMu";
export const FORME_VIDE = "vide";
/** Séparateur des cases d'une grille ⁄ des champs d'un ensemble (jamais tapé : caractère de contrôle). */
export const SEPARATEUR_CASES = "\u001f";
export const encoderCases = (cases: string[]): string => cases.join(SEPARATEUR_CASES);
export const decoderCases = (texte: string): string[] => (texte ?? "").split(SEPARATEUR_CASES);

/** Ce que l'élève désigne en touchant des points : une droite (2 points), un plan (3 points), un point (1). */
/** « vecteur » (5e (6h), « Géométrie vectorielle », 56gen134) : deux points DANS L'ORDRE (origine puis extrémité), tracé
 * en flèche ; ajout pur, les trois autres natures ne changent pas. */
export type NatureDesignation = "droite" | "plan" | "point" | "vecteur";

export const POINTS_PAR_NATURE: Record<NatureDesignation, number> = { droite: 2, plan: 3, point: 1, vecteur: 2 };

/** Figure à points touchables : le SVG de base (le même que l'énoncé et le papier) et, dans SON repère (viewBox
 * `largeur` × `hauteur`), la position de chaque point nommé. `droite` / `plan` : tracé de ce qui est désigné (droite
 * prolongée, polygone du plan) ; `null` si les points ne conviennent pas (alignés, inconnus). */
export interface FigureSommets {
  svg: string;
  largeur: number;
  hauteur: number;
  points: { nom: string; x: number; y: number; /** « sommet » (défaut) ou « point » (centre, milieu…), pour l'aria-label. */ genre?: "sommet" | "point" }[];
  droite?: (a: string, b: string) => { x1: number; y1: number; x2: number; y2: number } | null;
  plan?: (noms: string[]) => { x: number; y: number }[] | null;
}

/** Noms de points lus dans une désignation tapée ou touchée (« AG », « (AG) », « a g », « plan BDE ») : lettres
 * majuscules, une par point ; `null` si un caractère n'est pas une lettre (saisie illisible). */
export function lireNomsDesignation(texte: string): string[] | null {
  const t = (texte ?? "")
    .replace(/\b(droite|plan|point|sommet|vecteur)\b/gi, "")
    .replace(/[\s()[\]{},;.\-–—→\u20d7]/g, "");
  if (t === "") return null;
  if (!/^[A-Za-z]+$/.test(t)) return null;
  return t.toUpperCase().split("");
}

/** « Droite AG », « Plan BDE », « Point O » — ce que l'élève a désigné, écrit en clair à côté du champ. */
export function libelleDesignation(nature: NatureDesignation, noms: string[]): string {
  const debut = nature === "droite" ? "Droite" : nature === "plan" ? "Plan" : nature === "vecteur" ? "Vecteur" : "Point";
  const manque = POINTS_PAR_NATURE[nature] - noms.length;
  if (noms.length === 0) return `${debut} : touche ${nature === "point" ? "un point" : nature === "vecteur" ? "l'origine, puis l'extrémité," : `${POINTS_PAR_NATURE[nature]} points`} sur la figure`;
  return manque > 0 ? `${debut} ${noms.join("")}… (encore ${manque} point${manque > 1 ? "s" : ""})` : `${debut} ${noms.join("")}`;
}

export interface OptionEcran {
  id: string;
  fragments: Frag[];
}

/** Aide d'un niveau : une phrase (fragments, KaTeX en ligne permis) puis, éventuellement, une formule centrée. */
export interface AideEcran {
  texte: Frag[];
  latex?: string;
  /** Figure SVG (chaîne) sous le texte de l'aide (5gen63 : report par la diagonale) ; jamais la
   * réponse de l'écran. */
  figure?: string;
}

/** Une ligne d'intervalle saisie (écran « intervalles ») : crochets + deux bornes. */
export interface LigneIntervalle {
  ouvrant: "[" | "]";
  gauche: string;
  droite: string;
  fermant: "[" | "]";
}

export type ModeEcran =
  | {
      type: "champs";
      champs: ChampEcran[];
      symboles?: { label: string; options: { id: string; latex: string }[] };
      /** Champs simples CÔTE À CÔTE (`field-row field-row-wrap`, comme `DeuxChampsVecteurs` du 4e) : les trois composantes
       * d'un vecteur, les trois coordonnées d'un point de l'espace (5e (6h), 56gen131–142). Absent : un champ par ligne. */
      enLigne?: boolean;
    }
  /** Ensemble CONSTRUIT (`EnsembleReelGuideBuilder` : « ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », « ∅ (vide) »),
   * jamais tapé (lot 2 de la saisie) ; transmis comme le texte lu par `lireEnsemble` (`ensembleGuideTexte.ts`). */
  | {
      type: "ensemble";
      prefixApercu: string;
      avecVide?: boolean;
      versTexte?: (g: EnsembleReelGuide) => string;
      /** Bouton « Valeur(s) » (valeurs isolées, aperçu « {…} »), 56gen18. */
      avecValeurs?: boolean;
      /** Bornes et valeurs EXACTES (√, π) : l'ensemble est transmis tel qu'écrit (texte lu par `lireEnsemble`). */
      exact?: boolean;
    }
  | { type: "choix"; options: OptionEcran[] }
  | {
      type: "intervalles";
      variable: string;
      /** Repères des deux bornes (défaut : angles en π, 5gen55). */
      placeholders?: [string, string];
      /** Bouton « ∅ » (ensemble vide) proposé à côté des intervalles (5gen62 : toujours présent sur
       * ses écrans d'ensemble, pour ne jamais trahir le cas particulier). */
      vide?: boolean;
    };

/** Tableau de données affiché sous l'énoncé (relevés…). */
export interface TableauDonnees {
  entetes: Frag[][];
  lignes: string[][];
  /** Rangées affichées horizontalement (une ligne par grandeur) plutôt qu'en colonnes. */
  horizontal?: boolean;
}

export interface DefinitionEcrans<E, P extends string> {
  phases(e: E): P[];
  estChoix(e: E, phase: P): boolean;
  mode(e: E, phase: P): ModeEcran;
  libelle(e: E, phase: P): string;
  consigneGenerale(e: E): Frag[];
  /** Figure SVG (chaîne) affichée sous l'énoncé, propre à l'écran (jamais la réponse de l'écran). */
  figure?(e: E, phase: P): string | null;
  tableau?(e: E): TableauDonnees | null;
  consigne(e: E, phase: P): Frag[];
  /** Consigne affichée à l'ÉCRAN quand elle doit dire plus que celle du papier (forme attendue, précision : lot 2 de
   * la saisie, la consigne ne va plus dans le placeholder) ; absente : `consigne`. Le papier lit toujours `consigne`. */
  consigneEcran?(e: E, phase: P): Frag[];
  /** Saisie lisible mais APPROCHÉE (ou dans une autre unité) alors que la forme exacte est demandée :
   * message, AUCUNE tentative consommée (`null` sinon) — 5gen58–5gen60, 6gen156–6gen159. */
  approchee?(e: E, phase: P, valeurs: string[]): string | null;
  aide1(e: E, phase: P): AideEcran;
  aide2(e: E, phase: P): AideEcran | null;
  /** Statut champ par champ (choix : une seule valeur ; intervalles : une valeur globale). */
  diagnostiquer(e: E, phase: P, valeurs: string[]): StatutVerification[];
  /** Saisie LISIBLE et JUSTE en valeur, mais pas sous la forme demandée (polynôme non développé ou
   * non réduit, crochet fermé sur un infini…) : message, AUCUNE tentative consommée (`null` sinon).
   * Absent : rien (5gen54–5gen57, 6gen148–6gen151 inchangés). */
  aReprendre?(e: E, phase: P, valeurs: string[]): Frag[] | null;
  /** Message ciblé sur une erreur du cours trahie par la réponse fausse (jamais la réponse). */
  piege(e: E, phase: P, valeurs: string[]): Frag[] | null;
  /** Saisie illisible, au gabarit « <Nature> non reconnu(e) : écris …, par exemple … . Cette saisie ne compte pas
   * comme une tentative. » ; jamais affiché sur un choix fermé (chaîne vide permise). */
  messageIllisible(e: E, phase: P): string;
  reponseAttendue(e: E, phase: P): Frag[];
  /** Valeur confirmée affichée dans « Ce qu'on sait déjà ». */
  recap(e: E, phase: P): Frag[];
  /** Deux niveaux d'aide aussi sur un choix fermé (quand `aide2` n'est pas nul) — 6gen148–6gen151 ;
   * absent : un seul niveau sur un choix fermé (5gen54–5gen57, inchangés). */
  aidesChoixDeuxNiveaux?: boolean;
  /** Choix fermé faux : explication affichée avec la réponse. */
  explicationChoix?(e: E, phase: P): string;
  /** Copie d'un élève fictif (lignes numérotées) et ligne signalée — détective 5gen58 (même rendu
   * que 6gen144). Absent : aucune copie (5gen54–5gen57 inchangés). */
  copie?(e: E, phase: P): { lignes: Frag[][]; signalee: number | null } | null;
  /** Choix fermé faux : le message ciblé de `piege` s'affiche avec la réponse révélée (5gen58–5gen60 ;
   * absent : rien, comme avant). */
  piegeChoixRevele?: boolean;
  /** Choix fermé JUGÉ (rendu de `4e/ui/choixFige.ts`) : id de la bonne option ; une fois l'écran
   * clos, l'option choisie fausse passe en rouge ✗ et la bonne en vert ✓ (5gen69, 5gen70 ; absent :
   * ancien rendu, autres générateurs inchangés). */
  bonneOption?(e: E, phase: P): string;
  correction(e: E): EtapeCorrection[];
  /** Résumé court de l'énoncé pour le bandeau replié (une ligne, ex. 6gen106 « Quadrillage 7 × 4, de A
   * à B, en évitant P ») ; absent : aperçu automatique (`CadreActions::apercuEnonce`). */
  apercuEnonce?(e: E): Frag[];
}

/** Rappels de syntaxe usuels (`ChampEcran.aideSaisie`) : π, √, ∞ se TAPENT (« pi », « sqrt », « inf »). */
export function aideSaisie(o: { pi?: boolean; racine?: boolean; infini?: boolean; ensemble?: boolean; puissance?: boolean; factorielle?: boolean }): string {
  const p: string[] = [];
  if (o.pi) p.push("pi pour π");
  if (o.racine) p.push("sqrt(…) pour √");
  if (o.puissance) p.push("^ pour une puissance");
  if (o.factorielle) p.push("! pour une factorielle");
  if (o.infini) p.push("+inf et -inf pour +∞ et −∞");
  if (o.ensemble) p.push("U pour ∪, R pour ℝ, {} pour ∅, inf pour ∞");
  return `Saisie : ${p.join(", ")}.`;
}

/** Valeur unique transmise au moteur quand l'élève choisit « ∅ » (écran « intervalles » avec `vide`). */
export const VALEUR_VIDE = "\u0002vide";

/** Encodage d'une ligne d'intervalle dans le tableau `valeurs: string[]` du moteur. */
const SEP = "\u0001";
export function encoderLigne(l: LigneIntervalle): string {
  return [l.ouvrant, l.gauche, l.droite, l.fermant].join(SEP);
}
export function decoderLigne(s: string): LigneIntervalle {
  const [o, g, d, f] = s.split(SEP);
  return { ouvrant: o === "]" ? "]" : "[", gauche: g ?? "", droite: d ?? "", fermant: f === "[" ? "[" : "]" };
}
