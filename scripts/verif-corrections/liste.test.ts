// Onglet « Corrections du cours » de l'administration : logique pure (`src/lib/correctionsCoursListe.ts`).
import { findChapter } from '../../src/content/chaptersIndex'
import { empreinteTexte, lireTexte, texteListePourAssistant, type VersionCorrection } from '../../src/lib/correctionsCours'
import {
  compterLignes,
  dateHeureCourte,
  decrireCible,
  diffMots,
  fusionnerTextes,
  grouperParChapitre,
  jetons,
  lignesCorrections,
  lignesPourAssistant,
  rappelIntegration,
  resumeDiff,
  versionReappliquee,
  versionRetour,
} from '../../src/lib/correctionsCoursListe'
import { ATTENDU, C_BOITE, C_POS, IDS, MAINTENANT, POS_CODE, POS_FUSION, POS_VALEUR, POS_ANCIEN, versionsFictives } from './donnees-admin'

let ok = 0, ko = 0
const v = (c: boolean, m: string) => { if (c) ok++; else { ko++; console.log('ÉCHEC', m) } }
const maintenant = Date.parse(MAINTENANT)
const toutes = versionsFictives()
const lignes = lignesCorrections(toutes, { maintenant })
const parId = new Map(lignes.map((l) => [l.version.id, l]))

// États et comptes
for (const [vid, etat] of Object.entries(ATTENDU.etats)) v(parId.get(vid)?.etat === etat, `état de ${vid} : ${parId.get(vid)?.etat} ≠ ${etat}`)
const c = compterLignes(lignes)
v(c.toutes === ATTENDU.toutes && c.enLigne === ATTENDU.enLigne && c.misesDeCote === ATTENDU.misesDeCote && c.aArchiver === ATTENDU.aArchiver && c.retirees === ATTENDU.retirees && c.archivees === ATTENDU.archivees, `comptes ${JSON.stringify(c)}`)
v(!parId.has(IDS.moyAncienne) && parId.get(IDS.moy)!.versions.length === 2 && parId.get(IDS.moy)!.versions[0].id === IDS.moy, 'plusieurs versions : une ligne, la plus récente en vigueur, historique de 2')
v(parId.get(IDS.deplacee)!.deplacee && parId.get(IDS.deplacee)!.cibleReelle === 's:frequences/blocks/1/text', 'déplacée : cible réelle')
v(parId.get(IDS.cote)!.texteActuel === POS_CODE, 'mise de côté : texte actuel du code')
v(parId.get(IDS.coteDisparu)!.texteActuel === null, 'mise de côté : texte disparu')
// Retirée ancienne (> 30 jours) omise
{
  const vieille: VersionCorrection = { ...toutes.find((x) => x.id === IDS.retiree)!, id: 'x', cible: 's:histogramme/blocks/4/text', cree_le: '2026-10-01T10:00:00Z' }
  v(!lignesCorrections([vieille], { maintenant }).length, 'retour à l’origine de plus de 30 jours : omis')
}
// Chapitre inconnu → mise de côté
v(lignesCorrections([{ ...toutes[1], id: 'y', chapitre: 'disparu' }], { maintenant })[0].etat === 'mise-de-cote', 'chapitre inconnu : mise de côté')

// Lieux
const st = findChapter('4e', 'statistique-descriptive')!
v(parId.get(IDS.moy)!.lieu.titre === 'Point 3 · paragraphe 1' && parId.get(IDS.moy)!.lieu.sousTitre === 'Moyenne pondérée' && parId.get(IDS.moy)!.lieu.ancre === '#moyenne', `lieu paragraphe : ${JSON.stringify(parId.get(IDS.moy)!.lieu)}`)
v(parId.get(IDS.ajout)!.lieu.titre === 'Point 3 · ajout' && parId.get(IDS.ajout)!.lieu.sousTitre.startsWith('après l’encadré « '), `lieu ajout : ${JSON.stringify(parId.get(IDS.ajout)!.lieu)}`)
v(parId.get(IDS.masque)!.lieu.titre === 'Point 3 · encadré masqué', `lieu masqué : ${JSON.stringify(parId.get(IDS.masque)!.lieu)}`)
v(parId.get(IDS.essentiel)!.lieu.titre === 'Point 1 · L’essentiel' && parId.get(IDS.essentiel)!.lieu.sousTitre.startsWith('phrase 1'), 'lieu essentiel')
v(parId.get(IDS.lexique)!.lieu.titre === 'Mots du cours · « population »', 'lieu lexique')
v(parId.get(IDS.carte)!.lieu.titre === 'Point 1 · carte « Teste-toi » 1', 'lieu carte')
v(decrireCible(st, 'lede', 'texte').titre === 'Présentation du chapitre', 'lieu lede')
v(decrireCible(st, 's:position/blocks/6/blocks/0/text', 'texte').sousTitre.includes('morceau 1'), 'lieu exemple libre : morceau')

// Groupes : ordre des années puis des chapitres, mises de côté d'abord
const g = grouperParChapitre(lignes.filter((l) => l.etat !== 'archivee'))
v(g.map((x) => x.chapitre).join(',') === 'fonction-second-degre,statistique-descriptive,coniques', `ordre des chapitres : ${g.map((x) => x.chapitre)}`)
v(g[0].titre === '4e · La fonction du second degré', `titre de groupe : ${g[0].titre}`)
v(g[1].lignes[0].etat === 'mise-de-cote', 'mises de côté en tête du chapitre')

// Liste pour l'assistant
const lp = lignesPourAssistant(lignes)
v(lp.length === 12, `liste : ${lp.length} corrections`)
v(lp.some((l) => l.cible === 's:frequences/blocks/1/text') && !lp.some((l) => l.cible === 's:frequences/blocks/2/items/0'), 'liste : cible réelle d’une déplacée')
const texte = texteListePourAssistant(lp)
v(texte.startsWith('Intègre mes corrections (12)') && !texte.includes('Première idée') && texte.includes('Pour la calculer'), 'texte de la liste')

// Rappel
const r = rappelIntegration(lignes, maintenant)
v(r.afficher && r.tropNombreuses && r.tropAncienne && r.aIntegrer === 12 && r.plusAncienne === '2026-10-20T08:00:00Z', `rappel ${JSON.stringify(r)}`)
const recentes = lignes.filter((l) => l.etat === 'en-ligne' && l.version.cree_le > '2026-11-20')
v(recentes.length === 11 && rappelIntegration(recentes, maintenant).tropNombreuses && !rappelIntegration(recentes, maintenant).tropAncienne, 'rappel : 11 récentes (plus de 10)')
v(!rappelIntegration(recentes.slice(0, 10), maintenant).afficher, 'pas de rappel : 10 récentes')
v(rappelIntegration(lignes.filter((l) => l.version.id === IDS.co1), maintenant).tropAncienne, 'rappel : une seule de plus d’un mois')
v(!rappelIntegration(lignes.filter((l) => l.version.id === IDS.co2), Date.parse('2026-12-27T10:00:00Z')).afficher, 'pas de rappel : moins d’un mois')

// Comparaison et fusion
v(jetons('a $x + 1$ **b c** [[4e/x#y|z w]]').filter((t) => t.trim()).length === 4, 'jetons : formule, gras et lien entiers')
const d = diffMots('Il vaut n et 100 %.', 'Il vaut $n$ et 100 %.')
v(d.some((s) => s.t === '-' && s.s === 'n') && d.some((s) => s.t === '+' && s.s === '$n$'), `diff formule : ${JSON.stringify(d)}`)
const dm = diffMots(POS_ANCIEN, POS_VALEUR)
v(dm.filter((s) => s.t === '-').length === 1 && dm.find((s) => s.t === '-')!.s.includes('Ce n\'est pas un calcul sur'), `diff regroupé : ${JSON.stringify(dm.filter((s) => s.t !== '='))}`)
const rd = resumeDiff(dm)
v(rd[0].s.startsWith('… ') && rd[rd.length - 1].s.endsWith(' …'), 'résumé : contexte raccourci')
const f = fusionnerTextes(POS_ANCIEN, POS_VALEUR, POS_CODE)
v(f.texte === POS_FUSION && f.gardes === 1 && f.ecartes === 0, `fusion : ${f.texte}`)
// cas de la maquette : le code a changé la MÊME phrase → la correction gagne, l'autre changement est gardé
{
  const o = 'dans l’ordre. Ce n’est pas un calcul sur les valeurs elles-mêmes. La médiane coupe la série en deux moitiés égales.'
  const val = 'dans l’ordre. On ne calcule pas avec les valeurs elles-mêmes. La médiane coupe la série en deux moitiés égales.'
  const act = 'dans l’ordre. On ne fait aucun calcul avec les valeurs elles-mêmes. La médiane coupe la série rangée en deux moitiés égales.'
  const fm = fusionnerTextes(o, val, act)
  v(fm.texte === 'dans l’ordre. On ne calcule pas avec les valeurs elles-mêmes. La médiane coupe la série rangée en deux moitiés égales.' && fm.ecartes === 1 && fm.gardes === 1, `fusion de la maquette : ${fm.texte}`)
}

// Nouvelles versions
const rv = versionReappliquee(parId.get(IDS.cote)!, st, 'Nouveau.')!
v(rv.cible === C_POS && rv.empreinte === empreinteTexte(POS_CODE) && rv.origine === POS_CODE && rv.valeur === 'Nouveau.', 'réappliquer : nouvelle empreinte et origine du code')
v(versionReappliquee(parId.get(IDS.coteDisparu)!, st) === null, 'réappliquer impossible : texte disparu')
const ra = versionReappliquee(parId.get(IDS.coteAjout)!, st)!
v(ra.nature === 'ajout' && ra.empreinte !== 'f1:deadbeef' && ra.valeur === parId.get(IDS.coteAjout)!.version.valeur, 'réappliquer un ajout : ancré sur le bloc actuel')
const gr = versionRetour(parId.get(IDS.cote2)!)
v(gr.valeur === null && gr.cible === C_BOITE, 'garder le nouveau texte : valeur NULL sur l’ancienne cible')
// la version réappliquée remet la ligne en ligne
{
  const nouvelle: VersionCorrection = { ...rv, id: 'z', etat: 'active', auteur: null, cree_le: '2026-12-08T09:00:00Z' }
  const l2 = lignesCorrections([...toutes, nouvelle], { maintenant })
  v(l2.find((l) => l.cle.endsWith(C_POS))!.etat === 'en-ligne' && lireTexte(st, C_POS) === POS_CODE, 'réappliquée : en ligne')
}
v(dateHeureCourte('2026-12-01T13:32:00Z') === '01/12 · 14 h 32', `date : ${dateHeureCourte('2026-12-01T13:32:00Z')}`)

console.log(`${ok} vérifications réussies, ${ko} échec(s)`)
if (ko) process.exit(1)
