import { Fragment, type ReactNode } from 'react'

/** Espaces insécables de la typographie française (avant : ; ? ! », après «). */
export function nb(s: string): string {
  return s.replace(/« /g, '« ').replace(/ »/g, ' »').replace(/ ([:;?!])/g, ' $1')
}

const JETON = /\*\*([^*]+)\*\*|`([^`]+)`|\[\[([^\]]+)\]\]/g

/** Mini-syntaxe des fiches : **gras**, `texte à taper`, [[B]] = touche du clavier. */
export function TexteGuide({ texte }: { texte: string }) {
  const morceaux: ReactNode[] = []
  let dernier = 0
  let m: RegExpExecArray | null
  const t = nb(texte)
  JETON.lastIndex = 0
  while ((m = JETON.exec(t))) {
    if (m.index > dernier) morceaux.push(t.slice(dernier, m.index))
    if (m[1] !== undefined) morceaux.push(<b key={m.index}>{m[1]}</b>)
    else if (m[2] !== undefined) morceaux.push(<code key={m.index}>{m[2]}</code>)
    else morceaux.push(<kbd key={m.index} className="gd-kbd">{m[3]}</kbd>)
    dernier = m.index + m[0].length
  }
  if (dernier < t.length) morceaux.push(t.slice(dernier))
  return (
    <>
      {morceaux.map((x, i) => (
        <Fragment key={i}>{x}</Fragment>
      ))}
    </>
  )
}

/** Texte brut (titre de page, meta description, données structurées). */
export const texteBrutGuide = (s: string) => nb(s.replace(/\*\*/g, '').replace(/`/g, '').replace(/\[\[([^\]]+)\]\]/g, '$1'))
