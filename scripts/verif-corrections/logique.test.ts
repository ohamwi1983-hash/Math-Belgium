// Logique pure des corrections du cours (0018) : esbuild + node (`node scripts/verif-corrections/lancer.mjs`).
import { appliquerCorrections, ciblesModifiables, empreinteTexte, empreinteBloc, lireTexte, metaBloc, cibleDuChamp, cibleAjout, cibleMasque, prochainRangAjout, texteListePourAssistant, type CorrectionPublique } from '../../src/lib/correctionsCours'
import { findChapter } from '../../src/content/chaptersIndex'

let ok = 0, ko = 0
const v = (c: boolean, m: string) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m) } }
const ch = findChapter('4e', 'statistique-descriptive') ?? findChapter('4e', (findChapter as any) && 'fonction-second-degre')!
const s0 = ch.sections[0]
const iPara = s0.blocks.findIndex((b) => b.kind === 'para')
const cPara = `s:${s0.id}/blocks/${iPara}/text`
const orig = lireTexte(ch, cPara)!
let n = 0
const corr = (cible: string, nature: CorrectionPublique['nature'], empreinte: string, valeur: string): CorrectionPublique => ({ id: String(++n), cible, nature, empreinte, valeur, cree_le: `2026-12-02T10:00:0${n}Z` })

const toutes = ciblesModifiables(ch)
v(toutes.includes(cPara), 'cible du paragraphe modifiable')
v(toutes.includes('lede'), 'lede modifiable')
v(!toutes.some((t) => t.endsWith('/title') || t.endsWith('/badge') || t.endsWith('/label')), 'aucun titre / badge / libellé')
v(toutes.some((t) => t.startsWith('lexique:')) === !!ch.lexique?.length, 'lexique')

// sans correction : objet d'origine
v(appliquerCorrections(ch, []).chapitre === ch, 'sans correction : même objet')

// texte
const r1 = appliquerCorrections(ch, [corr(cPara, 'texte', empreinteTexte(orig), 'Nouveau **texte**.')])
v(lireTexte(r1.chapitre, cPara) === 'Nouveau **texte**.', 'texte remplacé')
v(lireTexte(ch, cPara) === orig, "l'origine n'est pas modifiée")
v(r1.chapitre.sections[1] === ch.sections[1], 'les autres sections sont partagées')
v(r1.appliquees.length === 1 && r1.misesDeCote.length === 0, 'appliquée')

// empreinte fausse, texte introuvable : mise de côté
const r2 = appliquerCorrections(ch, [corr(cPara, 'texte', empreinteTexte('ancien texte disparu'), 'X')])
v(lireTexte(r2.chapitre, cPara) === orig && r2.misesDeCote.length === 1 && r2.misesDeCote[0].texteActuel === orig, 'mise de côté')

// déplacé : la cible pointe ailleurs, le texte d'origine est retrouvé dans le même point
const autre = toutes.find((t) => t.startsWith(`s:${s0.id}/`) && t !== cPara && lireTexte(ch, t) !== orig)!
const r3 = appliquerCorrections(ch, [corr(autre, 'texte', empreinteTexte(orig), 'Déplacé')])
v(lireTexte(r3.chapitre, cPara) === 'Déplacé' && r3.appliquees[0].cibleReelle === cPara, 'texte retrouvé ailleurs dans le point')

// intégrée : le code contient déjà la valeur
const r4 = appliquerCorrections(ch, [corr(cPara, 'texte', empreinteTexte('vieux'), orig)])
v(r4.integrees.length === 1 && r4.misesDeCote.length === 0, 'intégrée (texte déjà dans le code)')

// plusieurs versions : la plus récente gagne
const a = corr(cPara, 'texte', empreinteTexte(orig), 'V1'); const b = corr(cPara, 'texte', empreinteTexte(orig), 'V2')
v(lireTexte(appliquerCorrections(ch, [b, a]).chapitre, cPara) === 'V2', 'la plus récente gagne')

// ajout et masquage
const blocs = `s:${s0.id}/blocks`
const ajDebut = corr(cibleAjout(blocs, -1, 1), 'ajout', '', 'Au début.')
const aj = corr(cibleAjout(blocs, 0, 1), 'ajout', empreinteBloc(s0.blocks[0]), 'Après le premier.')
const aj2 = corr(cibleAjout(blocs, 0, 2), 'ajout', empreinteBloc(s0.blocks[0]), 'Encore après.')
const ma = corr(cibleMasque(blocs, 1), 'masquer', empreinteBloc(s0.blocks[1]), 'oui')
const r5 = appliquerCorrections(ch, [aj2, aj, ma, ajDebut])
const sb = r5.chapitre.sections[0].blocks
v(sb[0].kind === 'para' && (sb[0] as any).text === 'Au début.', 'ajout au début')
v(sb[1] === s0.blocks[0], 'bloc 0 inchangé')
v((sb[2] as any).text === 'Après le premier.' && (sb[3] as any).text === 'Encore après.', 'ajouts dans l’ordre des rangs')
v(sb.length === s0.blocks.length + 3 - 1, 'bloc masqué retiré pour les élèves')
v(!sb.includes(s0.blocks[1]), 'le bloc masqué n’est pas montré')
// admin : bloc masqué gardé et marqué, chemins
const r6 = appliquerCorrections(ch, [aj, ma], { admin: true })
const sa = r6.chapitre.sections[0].blocks
v(sa.length === s0.blocks.length + 1, 'admin : bloc masqué gardé')
v(metaBloc(sa[2])?.masque === true && metaBloc(sa[2])?.chemin === `${blocs}/1`, 'admin : masqué marqué avec son chemin')
v(metaBloc(sa[1])?.ajout === true && metaBloc(sa[1])?.chemin === aj.cible, 'admin : ajout marqué')
v(cibleDuChamp(sa[0], 'text') === `${blocs}/0/text`, 'admin : cible d’un champ')
v(cibleDuChamp(sa[1], 'text') === null, "admin : l'ajout n'a pas de cible texte (il se corrige par sa cible d'ajout)")
v(cibleDuChamp(r6.chapitre.sections[0], 'essentiel/0') === `s:${s0.id}/essentiel/0`, 'admin : cible d’une section')
// démasquer
v(appliquerCorrections(ch, [corr(cibleMasque(blocs, 1), 'masquer', empreinteBloc(s0.blocks[1]), 'non')]).chapitre.sections[0].blocks.length === s0.blocks.length, 'démasqué')
// ancre changée : mise de côté
v(appliquerCorrections(ch, [corr(cibleAjout(blocs, 0, 1), 'ajout', 'f1:00000000', 'x')]).misesDeCote.length === 1, 'ajout à ancre changée : mis de côté')
// ajout intégré dans le code (paragraphe déjà présent dans la liste) : intégré, jamais affiché deux fois
{
  const ch2 = { ...ch, sections: ch.sections.map((s, i) => (i === 0 ? { ...s, blocks: [s.blocks[0], { kind: 'para' as const, text: 'Après le premier.' }, ...s.blocks.slice(1)] } : s)) }
  const r = appliquerCorrections(ch2, [aj])
  v(r.integrees.length === 1 && r.integrees[0].id === aj.id && r.chapitre.sections[0].blocks.length === ch2.sections[0].blocks.length, 'ajout déjà dans le code : intégré, pas en double')
}
v(prochainRangAjout([aj, aj2], blocs, 0) === 3 && prochainRangAjout([aj], blocs, 5) === 1, 'prochain rang')

// lexique
if (ch.lexique?.length) {
  const m = ch.lexique[0]
  const c = `lexique:${m.mot}/definition`
  v(lireTexte(appliquerCorrections(ch, [corr(c, 'texte', empreinteTexte(m.definition), 'Déf.')]).chapitre, c) === 'Déf.', 'lexique corrigé')
}
// lede
v(appliquerCorrections(ch, [corr('lede', 'texte', empreinteTexte(ch.lede), 'Chapeau')]).chapitre.lede === 'Chapeau', 'lede corrigé')
// cible non modifiable (titre) : ignorée (mise de côté)
v(appliquerCorrections(ch, [corr(`s:${s0.id}/title`, 'texte', empreinteTexte(s0.title), 'Titre piraté')]).chapitre.sections[0].title === s0.title, 'un titre ne se corrige jamais')

const t = texteListePourAssistant([{ niveau: '4e', chapitre: 'x', cible: cPara, nature: 'texte', origine: 'A', valeur: 'B', cree_le: '2026-12-02T10:00:00Z' }])
v(t.includes('Avant : A') && t.includes('Après : B'), 'liste pour l’assistant')

console.log(`${ok} vérifications réussies, ${ko} échec(s)`)
if (ko) process.exit(1)
