import type { Block } from '../../content/types'
import { TexteCorrigeable } from '../correction/accroche'

/** Comparaison côte-à-côte "décomposition incomplète" vs "correcte" (ou équivalent). */
export function WrongRight({ block }: { block: Extract<Block, { kind: 'wrongRight' }> }) {
  return (
    <div className="wrong-right">
      <div className="wrong">
        <span className="tag">{block.wrongTag}</span>
        <TexteCorrigeable text={block.wrong} objet={block} champ="wrong" />
      </div>
      <div className="right">
        <span className="tag">{block.rightTag}</span>
        <TexteCorrigeable text={block.right} objet={block} champ="right" />
      </div>
    </div>
  )
}
