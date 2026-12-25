import { P } from '../data/layers'
import { small } from '../lib/stackSvg'

export default function MiniStack({ p }) {
  return <div className="mini" data-mini={p} dangerouslySetInnerHTML={{ __html: small(P[p], 92) }} />
}
