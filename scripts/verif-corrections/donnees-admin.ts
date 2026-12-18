// Données fictives de `corrections_cours` pour l'onglet « Corrections du cours » de l'administration (NON importé par
// l'application) : utilisées par liste.test.ts et par verif-admin.mjs (faux client). Empreintes et origines calculées
// sur le chapitre du CODE, comme le ferait l'éditeur. Heure de référence : mardi 08/12/2026, 10 h (Bruxelles).
import { findChapter } from '../../src/content/chaptersIndex'
import { empreinteBloc, empreinteTexte, lireTexte, type VersionCorrection } from '../../src/lib/correctionsCours'

export const MAINTENANT = '2026-12-08T10:00:00+01:00'
export const UID_ADMIN = '11111111-1111-4111-8111-111111111111'
const id = (n: number) => `c0000000-0000-4000-8000-${String(n).padStart(12, '0')}`

export const ST = { niveau: '4e', chapitre: 'statistique-descriptive' }
export const SD = { niveau: '4e', chapitre: 'fonction-second-degre' }
export const CO = { niveau: '6e-6h', chapitre: 'coniques' }

const st = findChapter(ST.niveau, ST.chapitre)!
const sd = findChapter(SD.niveau, SD.chapitre)!
const co = findChapter(CO.niveau, CO.chapitre)!
const sec = (ch: typeof st, sid: string) => ch.sections.find((s) => s.id === sid)!
const txt = (ch: typeof st, cible: string) => {
  const t = lireTexte(ch, cible)
  if (t === null) throw new Error(`cible sans texte : ${cible}`)
  return t
}
function remplacer(t: string, a: string, b: string): string {
  if (!t.includes(a)) throw new Error(`« ${a} » absent de « ${t.slice(0, 60)}… »`)
  return t.replace(a, b)
}

type Base = { niveau: string; chapitre: string }
function v(n: number, ch: Base, cible: string, nature: VersionCorrection['nature'], empreinte: string, origine: string | null, valeur: string | null, cree_le: string, etat: VersionCorrection['etat'] = 'active'): VersionCorrection {
  return { id: id(n), niveau: ch.niveau, chapitre: ch.chapitre, cible, nature, empreinte, origine, valeur, etat, auteur: UID_ADMIN, cree_le }
}

// --- textes du code utilisés ---
export const C_MOY = 's:moyenne/blocks/1/text'
const moy = txt(st, C_MOY)
export const C_POS = 's:mediane-quartiles/blocks/2/text'
export const POS_CODE = txt(st, C_POS)
/** Texte d'origine au moment de la correction (le code a changé depuis : « partage » → « coupe »). */
export const POS_ANCIEN = remplacer(POS_CODE, 'La **médiane** coupe la série', 'La **médiane** partage la série')
export const POS_VALEUR = remplacer(POS_ANCIEN, 'Ce n\'est pas un calcul sur les valeurs elles-mêmes.', 'On ne calcule pas avec les valeurs elles-mêmes.')
/** Proposition attendue : le nouveau texte du code + la phrase corrigée. */
export const POS_FUSION = remplacer(POS_CODE, 'Ce n\'est pas un calcul sur les valeurs elles-mêmes.', 'On ne calcule pas avec les valeurs elles-mêmes.')
const C_FREQ_PARA = 's:frequences/blocks/1/text'
const freqPara = txt(st, C_FREQ_PARA)
const C_FREQ_BATONS = 's:frequences/blocks/5/text'
const freqBatons = txt(st, C_FREQ_BATONS)
const C_ESS = 's:frequences/essentiel/0'
const ess = txt(st, C_ESS)
const C_HIST = 's:histogramme/blocks/1/text'
const hist = txt(st, C_HIST)
export const C_BOITE = 's:boite/blocks/2/text'
const boite = txt(st, C_BOITE)
const BOITE_ANCIEN = remplacer(boite, 'résume une série', 'décrit une série')
const C_SD_PARA = 's:allure-parabole/blocks/5/text'
const sdPara = txt(sd, C_SD_PARA)
const C_CARTE = 's:allure-parabole/cartes/0/question'
const carte = txt(sd, C_CARTE)

export const IDS = {
  moyAncienne: id(1),
  moy: id(2),
  ajout: id(3),
  masque: id(4),
  cote: id(5),
  deplacee: id(6),
  integree: id(7),
  retireeAncienne: id(8),
  retiree: id(9),
  essentiel: id(10),
  lexique: id(11),
  coteAjout: id(12),
  coteDisparu: id(13),
  carte: id(14),
  co1: id(15),
  co2: id(16),
  co3: id(17),
  co4: id(18),
  co5: id(19),
  archivee: id(20),
  cote2: id(21),
  integree2: id(22),
}

export const VALEUR_MOY = `${moy} Pour la calculer, on multiplie chaque valeur par son effectif.`
export const VALEUR_ESS = remplacer(ess, 'vaut n et 100 %', 'vaut $n$ et 100 %')
export const VALEUR_AJOUT = 'Retiens l’ordre : on multiplie d’abord, on additionne ensuite, on divise à la fin.'
const coPara = (b: number) => txt(co, `s:caracteriser-parabole/blocks/${b}/text`)

export function versionsFictives(): VersionCorrection[] {
  const m = sec(st, 'moyenne').blocks
  return [
    v(1, ST, C_MOY, 'texte', empreinteTexte(moy), moy, `${moy} Première idée.`, '2026-12-01T12:10:00Z'),
    v(2, ST, C_MOY, 'texte', empreinteTexte(moy), moy, VALEUR_MOY, '2026-12-01T13:32:00Z'),
    v(3, ST, 's:moyenne/blocks/apres/2/1', 'ajout', empreinteBloc(m[2]), null, VALEUR_AJOUT, '2026-12-01T13:40:00Z'),
    v(4, ST, 's:moyenne/blocks/7/masque', 'masquer', empreinteBloc(m[7]), null, 'oui', '2026-12-01T13:44:00Z'),
    v(5, ST, C_POS, 'texte', empreinteTexte(POS_ANCIEN), POS_ANCIEN, POS_VALEUR, '2026-12-01T14:05:00Z'),
    // déplacée : vise un autre texte du point, mais le texte d'origine est retrouvé au paragraphe 1
    v(6, ST, 's:frequences/blocks/2/items/0', 'texte', empreinteTexte(freqPara), freqPara, remplacer(freqPara, 'La première étape est toujours', 'La première chose à faire est toujours'), '2026-12-01T13:51:00Z'),
    // intégrée : le code contient déjà la valeur
    v(7, ST, C_FREQ_BATONS, 'texte', empreinteTexte('ancien'), remplacer(freqBatons, 'C\'est la grande différence', 'Voilà la grande différence'), freqBatons, '2026-11-30T09:00:00Z'),
    v(8, ST, C_HIST, 'texte', empreinteTexte(hist), hist, `${hist} Un ajout retiré ensuite.`, '2026-11-25T10:00:00Z'),
    v(9, ST, C_HIST, 'texte', empreinteTexte(hist), hist, null, '2026-12-05T10:00:00Z'),
    v(10, ST, C_ESS, 'texte', empreinteTexte(ess), ess, VALEUR_ESS, '2026-12-01T15:10:00Z'),
    v(11, ST, 'lexique:population/definition', 'texte', empreinteTexte(st.lexique![0].definition), st.lexique![0].definition, 'L’ensemble de tous les individus qu’on étudie (des personnes, des objets…).', '2026-12-02T08:00:00Z'),
    v(12, ST, 's:histogramme/blocks/apres/3/1', 'ajout', 'f1:deadbeef', null, 'Un paragraphe ajouté dont le bloc d’ancrage a changé.', '2026-12-02T09:00:00Z'),
    v(13, ST, 's:position/blocks/80/text', 'texte', empreinteTexte('Un texte qui n’existe plus.'), 'Un texte qui n’existe plus.', 'Un texte corrigé qui n’existe plus.', '2026-12-02T09:30:00Z'),
    v(14, SD, C_CARTE, 'texte', empreinteTexte(carte), carte, 'Que t’apprend le signe de $a$ ?', '2026-12-02T09:12:00Z'),
    v(15, CO, 's:caracteriser-parabole/blocks/1/text', 'texte', empreinteTexte(coPara(1)), coPara(1), `${coPara(1)} (corrigé 1)`, '2026-10-20T08:00:00Z'),
    v(16, CO, 's:caracteriser-parabole/blocks/14/text', 'texte', empreinteTexte(coPara(14)), coPara(14), `${coPara(14)} (corrigé 2)`, '2026-11-28T08:00:00Z'),
    v(17, CO, 's:caracteriser-parabole/blocks/16/text', 'texte', empreinteTexte(coPara(16)), coPara(16), `${coPara(16)} (corrigé 3)`, '2026-11-28T08:10:00Z'),
    v(18, CO, 's:caracteriser-parabole/blocks/19/text', 'texte', empreinteTexte(coPara(19)), coPara(19), `${coPara(19)} (corrigé 4)`, '2026-11-28T08:20:00Z'),
    v(19, CO, 's:caracteriser-parabole/blocks/23/text', 'texte', empreinteTexte(coPara(23)), coPara(23), `${coPara(23)} (corrigé 5)`, '2026-11-28T08:30:00Z'),
    v(20, CO, 's:caracteristiques-communes/blocks/2/text', 'texte', 'f1:00000000', 'Texte archivé.', 'Texte archivé corrigé.', '2026-11-10T08:00:00Z', 'integree'),
    v(21, ST, C_BOITE, 'texte', empreinteTexte(BOITE_ANCIEN), BOITE_ANCIEN, remplacer(BOITE_ANCIEN, 'en cinq nombres seulement', 'en cinq nombres'), '2026-12-02T10:00:00Z'),
    v(22, SD, C_SD_PARA, 'texte', empreinteTexte('ancien'), 'Texte d’avant l’intégration.', sdPara, '2026-11-29T09:00:00Z'),
  ]
}

/** États attendus (au départ). */
export const ATTENDU = {
  toutes: 19,
  enLigne: 12,
  misesDeCote: 4,
  aArchiver: 2,
  retirees: 1,
  archivees: 1,
  etats: {
    [id(2)]: 'en-ligne',
    [id(3)]: 'en-ligne',
    [id(4)]: 'en-ligne',
    [id(5)]: 'mise-de-cote',
    [id(6)]: 'en-ligne',
    [id(7)]: 'a-archiver',
    [id(9)]: 'retiree',
    [id(10)]: 'en-ligne',
    [id(11)]: 'en-ligne',
    [id(12)]: 'mise-de-cote',
    [id(13)]: 'mise-de-cote',
    [id(14)]: 'en-ligne',
    [id(15)]: 'en-ligne',
    [id(16)]: 'en-ligne',
    [id(17)]: 'en-ligne',
    [id(18)]: 'en-ligne',
    [id(19)]: 'en-ligne',
    [id(20)]: 'archivee',
    [id(21)]: 'mise-de-cote',
    [id(22)]: 'a-archiver',
  } as Record<string, string>,
}
