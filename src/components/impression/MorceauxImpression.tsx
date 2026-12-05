import type { ChapterContent, ChapterSection } from '../../content/types'
import type { CartoucheEcole } from '../../entrainement/export/cartouche'
import { RichText } from '../Math'
import { BlockRenderer } from '../chapter/BlockRenderer'
import { numeroAffiche } from '../../lib/ordreChapitres'
import type { ReglagesImpression } from '../../lib/impression/reglages'

/**
 * Morceaux AJOUTÉS au document imprimé par le panneau « Imprimer le chapitre » (rendus cachés, puis recopiés par
 * `lib/impression/document.ts`). Le texte imprimé s'adresse aux élèves : tutoiement comme dans le cours.
 */

/** Cartouche de l'école (repris du profil, comme les feuilles et les évaluations). */
export function CartoucheImpression({ cartouche, chapter, ordre }: { cartouche: CartoucheEcole; chapter: ChapterContent; ordre: Parameters<typeof numeroAffiche>[1] }) {
  const n = numeroAffiche(chapter, ordre)
  const surtitre = [cartouche.ecoleNom, `Mathématiques — ${chapter.level}`, cartouche.professeur].filter((m) => m !== '')
  return (
    <div className="imp-cartouche">
      {cartouche.logo && (
        <div className="imp-cartouche-logo">
          <img src={cartouche.logo} alt="" />
        </div>
      )}
      <div className="imp-cartouche-texte">
        <span className="imp-cartouche-surtitre">{surtitre.join(' · ')}</span>
        <span className="imp-cartouche-titre">{n === null ? chapter.title : `Chapitre ${n} — ${chapter.title}`}</span>
        {cartouche.ecoleAdresse !== '' && <span className="imp-cartouche-adresse">{cartouche.ecoleAdresse}</span>}
      </div>
    </div>
  )
}

/** Ligne « Nom, classe, date » en haut de la première page. */
export function LigneNom() {
  return (
    <div className="imp-ligne-nom">
      <span className="imp-champ imp-champ-nom">Nom :</span>
      <span className="imp-champ imp-champ-classe">Classe :</span>
      <span className="imp-champ imp-champ-date">Date :</span>
    </div>
  )
}

/** Page de garde : année, titre, sommaire de ce qui est imprimé. */
export function PageDeGarde({ chapter, reglages, ordre }: { chapter: ChapterContent; reglages: ReglagesImpression; ordre: Parameters<typeof numeroAffiche>[1] }) {
  const n = numeroAffiche(chapter, ordre)
  const r = reglages
  const points: ChapterSection[] =
    r.quoi === 'points' ? chapter.sections.filter((s) => r.points.includes(s.id)) : r.quoi === 'entier' || r.quoi === 'essentiel' ? chapter.sections : []
  const avant = r.quoi === 'entier' ? !!chapter.intro : r.quoi === 'points' ? r.plusIntro && !!chapter.intro : false
  const apres: string[] = []
  if (r.quoi === 'entier' || (r.quoi === 'points' && r.plusSynthese)) apres.push('Ce qu’il faut retenir')
  if ((r.quoi === 'entier' || r.quoi === 'essentiel' || r.quoi === 'formulaire' || (r.quoi === 'points' && r.plusFormulaire)) && chapter.formulaire) apres.push('Formulaire')
  if ((r.quoi === 'lexique' || (r.quoi === 'points' && r.plusLexique)) && chapter.lexique?.length) apres.push('Mots du cours')
  const genre = r.quoi === 'essentiel' ? 'L’essentiel' : r.quoi === 'formulaire' ? 'Formulaire' : r.quoi === 'lexique' ? 'Mots du cours' : r.quoi === 'points' ? 'Extraits du cours' : 'Cours'
  return (
    <section className="imp-garde">
      <p className="imp-garde-niveau">{n === null ? chapter.level : `${chapter.level} — Chapitre ${n}`}</p>
      <h1 className="imp-garde-titre">{chapter.title}</h1>
      <p className="imp-garde-genre">{genre}</p>
      {(points.length > 0 || avant || apres.length > 0) && (
        <div className="imp-garde-sommaire">
          <p className="imp-garde-sommaire-titre">Sommaire</p>
          <ol>
            {avant && chapter.intro && (
              <li>
                <span className="imp-garde-num">—</span>
                <RichText text={chapter.intro.title} />
              </li>
            )}
            {points.map((s) => (
              <li key={s.id}>
                <span className="imp-garde-num">{s.number}.</span>
                <RichText text={s.title} />
              </li>
            ))}
            {apres.map((t) => (
              <li key={t}>
                <span className="imp-garde-num">—</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}

const ENCADRES_ESSENTIEL = new Set(['definition', 'rappel', 'methode'])

/** « L'essentiel » : par point, le titre, les phrases `essentiel`, les encadrés définition / rappel / méthode. */
export function EssentielDocument({ chapter }: { chapter: ChapterContent }) {
  return (
    <div>
      {chapter.sections.map((s) => {
        const encadres = s.blocks.filter((b) => ENCADRES_ESSENTIEL.has(b.kind))
        if (!s.essentiel?.length && encadres.length === 0) return null
        return (
          <section className="chapter-section imp-ess-point" id={`imp-ess-${s.id}`} key={s.id}>
            <h2 className="imp-ess-titre">
              <span className="imp-ess-num">{s.number}.</span> <RichText text={s.title} />
            </h2>
            {s.essentiel && s.essentiel.length > 0 && (
              <div className="callout imp-essentiel">
                <p className="callout-label">L’essentiel</p>
                <ul className="plain">
                  {s.essentiel.map((p, i) => (
                    <li key={i}>
                      <RichText text={p} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {encadres.map((b, i) => (
              <BlockRenderer key={i} block={b} />
            ))}
          </section>
        )
      })}
    </div>
  )
}

/** Mots du cours : mot, définition, exemple — par point quand le mot y est expliqué. */
export function LexiqueDocument({ chapter }: { chapter: ChapterContent }) {
  const mots = chapter.lexique ?? []
  if (mots.length === 0) return null
  const groupes: { cle: string; titre: string; numero: number | null; mots: typeof mots }[] = []
  const generaux = mots.filter((m) => !m.etape || !chapter.sections.some((s) => s.id === m.etape))
  if (generaux.length) groupes.push({ cle: '@', titre: chapter.intro ? 'Pour tout le chapitre' : 'Pour tout le chapitre', numero: null, mots: generaux })
  for (const s of chapter.sections) {
    const ici = mots.filter((m) => m.etape === s.id)
    if (ici.length) groupes.push({ cle: s.id, titre: s.titreCourt ?? s.title, numero: s.number, mots: ici })
  }
  return (
    <section className="imp-lexique">
      <h2 className="section-title imp-lexique-titre">Mots du cours</h2>
      {groupes.map((g) => (
        <div className="imp-lexique-groupe" key={g.cle}>
          <h3 className="sub-title imp-lexique-point">
            {g.numero !== null && <span className="imp-ess-num">Point {g.numero} · </span>}
            <RichText text={g.titre} />
          </h3>
          {g.mots.map((m) => (
            <div className="imp-mot" key={m.mot}>
              <p className="imp-mot-nom">{m.mot}</p>
              <p className="imp-mot-def">
                <RichText text={m.definition} />
              </p>
              {m.exemple && (
                <p className="imp-mot-ex">
                  <span className="imp-mot-ex-et">Exemple : </span>
                  <RichText text={m.exemple} />
                </p>
              )}
            </div>
          ))}
        </div>
      ))}
    </section>
  )
}
