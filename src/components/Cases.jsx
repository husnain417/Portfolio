import { CASES } from '../data/cases'
import CasePage from './CasePage'

export default function Cases() {
  return (
    <div id="cases">
      {CASES.map((page) => (
        <CasePage key={page.id} page={page} />
      ))}
    </div>
  )
}
