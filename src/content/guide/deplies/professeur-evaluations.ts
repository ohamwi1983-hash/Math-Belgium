import type { Depliage } from '../types'

/**
 * Domaine « evaluations » du catalogue professeur en images (page « domaine » du guide) : une carte par possibilité, même rang que
 * dans `catalogue.ts`, chacune avec une vraie capture (`scripts/guide/capturer.mjs`). Vouvoiement. Tant que `cartes` est vide,
 * la page n'existe pas et le catalogue ne propose pas le lien.
 */
const depliage: Depliage = {
  public: 'professeur',
  domaine: 'evaluations',
  intro: '',
  cartes: [],
}

export default depliage
