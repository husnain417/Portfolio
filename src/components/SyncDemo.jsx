/* Two phones, one job. The model is changed in place and drawn with flushSync,
   because the dot's path is measured from the updated boxes. */
import { useEffect, useReducer, useRef } from 'react'
import { flushSync } from 'react-dom'
import { BASE, FIELD, PRESETS, STATUS, pull, push, start } from '../lib/syncRules'
import { ends, travel, wait } from '../lib/travel'

const DEVICES = [
  ['a', 'Phone A'],
  ['s', 'Server'],
  ['b', 'Phone B'],
]
const EMPTY = 'Both phones are offline. Changes stay on the phone until it reconnects.'

export default function SyncDemo() {
  const model = useRef(null)
  model.current ||= start('fields')
  const [, redraw] = useReducer((n) => n + 1, 0)
  const show = () => flushSync(redraw)
  const grid = useRef(null)
  const boxes = useRef({})
  const joinButton = useRef(null)
  const reset = useRef(null)
  const token = useRef(0)
  const gone = useRef(null)

  useEffect(() => {
    const controller = (gone.current = new AbortController())
    return () => {
      token.current++
      controller.abort()
    }
  }, [])

  const load = (which) => {
    token.current++
    model.current = start(which)
    show()
  }

  const join = async () => {
    // aria-disabled keeps the button focusable, so the click is refused here.
    if (model.current.state !== 'off') return
    const mine = ++token.current
    const ok = () => mine === token.current
    const fast = matchMedia('(prefers-reduced-motion:reduce)').matches
    const m = model.current
    const fly = (from, to) => travel(grid.current, ...ends(boxes.current[from], boxes.current[to]), 420, gone.current.signal)
    m.state = 'busy'
    for (const d of ['a', 'b']) {
      if (!ok()) return
      m.dev[d].on = true
      show()
      if (!fast) {
        await wait(350)
        if (!ok()) return
        await fly(d, 's')
        if (!ok()) return
      }
      push(m, d)
      show()
      if (!fast) await wait(1100)
    }
    if (!ok()) return
    if (!fast) await Promise.all(['a', 'b'].map((d) => fly('s', d)))
    if (!ok()) return
    pull(m)
    m.state = 'done'
    show()
    // Not if the visitor has moved on.
    if ([joinButton.current, document.body].includes(document.activeElement)) reset.current.focus({ preventScroll: true })
  }

  const { which, state, log, dev, srv } = model.current
  const off = state === 'off'

  const device = ([d, name]) => {
    const server = d === 's'
    const on = !server && !off && dev[d].on
    const status = server ? (srv.gone ? 'Job deleted by the office' : 'Version ' + srv.v) : dev[d].say || (on ? 'Online' : 'Offline')
    const names = ['dev', server && 'srv', on && 'on', server && srv.gone && 'gone'].filter(Boolean).join(' ')
    return (
      <div key={d} className={names} ref={(el) => (boxes.current[d] = el)}>
        <p className="dev-h">
          <b>{name}</b>
          <span>{status}</span>
        </p>
        {Object.entries(FIELD).map(([k, label]) => {
          const Tag = server ? 'p' : 'label'
          const mark = server ? srv.hot?.[k] : !dev[d].say && !on && dev[d][k] !== BASE[k]
          const field = server
            ? null
            : {
                name: d + k,
                value: dev[d][k],
                disabled: !off,
                // onInput, not onChange: it also sees a value set by script.
                onInput: (e) => {
                  if (model.current.state !== 'off') return
                  model.current.dev[d][k] = e.target.value
                  redraw()
                },
              }
          return (
            <Tag key={k} className={mark ? 'fld mark' : 'fld'}>
              <span>{label}</span>
              {server ? (
                <b>{srv[k]}</b>
              ) : k === 'status' ? (
                <select {...field}>
                  {STATUS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input type="text" maxLength={40} autoComplete="off" {...field} />
              )}
            </Tag>
          )
        })}
      </div>
    )
  }

  return (
    <div className="sync" data-sync="">
      <div className="sync-top">
        <b>Two phones, one job</b>
        <div className="tabs" role="group" aria-label="Choose what happens offline">
          {Object.entries(PRESETS).map(([k, [label]]) => (
            <button key={k} type="button" className="btn sm" data-k={k} aria-pressed={k === which} onClick={() => load(k)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="sync-grid" ref={grid}>
        {DEVICES.map(device)}
      </div>
      <div role="status">
        <ol className="sync-log">
          {(log.length ? log : [{ text: EMPTY }]).map(({ text, flag }, i) => (
            <li key={i} className={flag ? 'flag' : undefined}>
              {text}
            </li>
          ))}
        </ol>
      </div>
      <div className="ctl">
        <button type="button" className="btn sm solid" aria-disabled={off ? undefined : true} ref={joinButton} onClick={join}>
          Reconnect both
        </button>
        <button type="button" className="btn sm" ref={reset} onClick={() => load(which)}>
          Start again
        </button>
      </div>
    </div>
  )
}
