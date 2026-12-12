import type { Depliage } from '../types'

/**
 * Domaine « entrainer » du catalogue eleve en images (page « domaine » du guide) : une carte par possibilité, même rang que
 * dans `catalogue.ts`, chacune avec une vraie capture (`scripts/guide/capturer.mjs`). Tutoiement, français facile. Tant que `cartes` est vide,
 * la page n'existe pas et le catalogue ne propose pas le lien.
 */
const depliage: Depliage = {
  public: 'eleve',
  domaine: 'entrainer',
  intro: '',
  cartes: [],
}

export default depliage
