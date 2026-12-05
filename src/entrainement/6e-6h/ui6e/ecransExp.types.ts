/**
 * Contrat des générateurs « à écrans » 6gen144–6gen147 (6e ch. 2) et 6gen152–6gen155 (6e ch. 1).
 *
 * Lot 3 de la saisie (`.claude/rules/saisie-reponses.md`) : ces générateurs passent sur le socle d'écrans du 5e
 * (`5e-4h/components5e/AppEcransTrigo.tsx`, déjà utilisé par 6gen148–6gen151 et 6gen156–6gen163), qui demande la
 * réponse à la façon du professeur (étiquette KaTeX « q = » à gauche du champ, unité dans l'étiquette, « ex : … »,
 * modes `liste` / `limite` / `ensemble`). Ce fichier ne fait plus que réexporter le contrat du socle (mêmes types,
 * mêmes fonctions `tx`, `lx`, `encoderLigne`, `decoderLigne`) : les `format….ts` lus par le papier sont inchangés.
 * Les anciens `AppEcransExp` / `EtapeEcransExp` / `sessionEcransExp` (copie du socle) sont retirés.
 */
export type { AideEcran, ChampEcran, DefinitionEcrans, Frag, LigneIntervalle, ModeEcran, OptionEcran, SaisieChamp, TableauDonnees } from "../../5e-4h/ui5e/ecransTrigo.types";
export { aideSaisie, decoderLigne, encoderLigne, lx, tx, VALEUR_VIDE } from "../../5e-4h/ui5e/ecransTrigo.types";
