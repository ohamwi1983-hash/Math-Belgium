/**
 * « Type d'exercice » du générateur — depuis le 17/12/2026, le composant partagé `ChoixTypeExercice`
 * (`entrainement/components/ChoixTypeExercice.tsx`, pastilles « La situation » / « Ce qu'on cherche ») remplace
 * l'ancienne liste déroulante « Choisir une variante ». Même nom, mêmes props (`options: { id, label }[]`,
 * `onGenerer(id)`) : les appels des générateurs ne changent pas. Les trois copies (4e, 5e (4h), 6e (6h))
 * réexportent le même composant.
 */
export { ChoixTypeExercice as SelecteurVarianteDev } from "../../components/ChoixTypeExercice";
export type { OptionVariante as OptionVarianteDev } from "../../components/facettesVariantes";
