import { MESSAGES_ILLISIBLE_TRIG } from "../../5e-4h/components5e/RetourSaisieTrig";
import { MESSAGES_ILLISIBLE_LIMITES } from "../../5e-4h/ui5e/retoursLimites";
import { MESSAGES_ILLISIBLE_FONCTIONS } from "../../5e-4h/ui5e/retoursFonctions1";

/**
 * Messages de saisie illisible des générateurs 5e (6h) sur le socle d'écrans (lot 2 de la saisie,
 * `.claude/rules/saisie-reponses.md`, A-0.5) : TOUJOURS le gabarit du professeur « <Nature> non reconnu(e) :
 * écris …, par exemple … . Cette saisie ne compte pas comme une tentative. » — ceux du professeur
 * (`MESSAGES_ILLISIBLE_TRIG`, `_LIMITES`, `_FONCTIONS`) d'abord, puis les quelques natures qu'ils n'ont pas.
 */
const FIN = " Cette saisie ne compte pas comme une tentative.";

export const MESSAGES_56 = {
  ...MESSAGES_ILLISIBLE_TRIG,
  nombre: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
  nombreExact: MESSAGES_ILLISIBLE_LIMITES.nombre,
  expression: MESSAGES_ILLISIBLE_FONCTIONS.expression,
  droite: MESSAGES_ILLISIBLE_LIMITES.droite,
  /** Champ « limite » du socle (comme 5gen20 : ±∞ et « la limite n'existe pas » par boutons). */
  limite: "Limite non reconnue : écris un nombre, par exemple −3 ou 7/2, ou choisis +∞ ou −∞ avec les boutons." + FIN,
  limiteExiste: "Limite non reconnue : écris un nombre, par exemple −3 ou 7/2, ou choisis +∞, −∞ ou « la limite n'existe pas » avec les boutons." + FIN,
  limiteExacte: "Limite non reconnue : écris un nombre exact, par exemple 3/2, √2 (ou sqrt(2)) ou π/3 (ou pi/3), ou choisis +∞ ou −∞ avec les boutons." + FIN,
  entier: "Nombre non reconnu : écris un nombre entier, par exemple 12 ou −3." + FIN,
  naturel: "Nombre non reconnu : écris un naturel, par exemple 2024." + FIN,
  valeurExacte: "Nombre non reconnu : écris une valeur exacte, par exemple −√3/2 (ou -sqrt(3)/2), 5π/7 (ou 5pi/7) ou 1/2." + FIN,
  fraction: "Fraction non reconnue : écris-la avec une barre, par exemple 7/20, ou un entier." + FIN,
  liste: "Valeur non reconnue : écris chaque valeur dans sa case, par exemple −3, 7/2 ou 2,5." + FIN,
  decomposition: "Produit non reconnu : écris les facteurs premiers séparés par * (ou un espace), avec ^ pour une puissance, par exemple 2^3 * 5^2." + FIN,
  periodique: "Nombre non reconnu : écris un nombre décimal, la période entre parenthèses, par exemple 7,1(45)." + FIN,
  asymptote: "Équation non reconnue : écris l'équation entière de l'asymptote, par exemple x=11 ou y=2x+1." + FIN,
  ensembleExact: "Ensemble non reconnu : écris chaque borne ou valeur comme un nombre exact, par exemple −3, 5/2 ou √7 (ou sqrt(7))." + FIN,
} as const;
