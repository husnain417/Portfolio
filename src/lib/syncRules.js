/* The rules of the Toolvio backend with its documented settings, checked by running
   SyncService and ConflictResolver:
   - only changed fields are sent, so edits to different fields both stay
   - the same field: the last one to sync wins, the audit log keeps the other
   - the record was deleted: the edit is not applied, status conflict_flagged */
export const BASE = { status: 'Scheduled', notes: 'Use side gate' }
export const FIELD = { status: 'Status', notes: 'Notes' }
export const STATUS = ['Scheduled', 'On site', 'Needs parts', 'Done']
export const PRESETS = {
  fields: ['Different fields', { status: 'Done' }, { notes: 'Dog in the yard' }, false],
  same: ['Same field', { status: 'Done' }, { status: 'Needs parts' }, false],
  gone: ['Deleted job', {}, { notes: 'Dog in the yard' }, true],
}

export function start(which) {
  const [, a, b, gone] = PRESETS[which]
  return {
    which,
    state: 'off',
    log: [],
    dev: { a: { ...BASE, ...a }, b: { ...BASE, ...b } },
    srv: { v: 1, gone, by: {}, ...BASE },
  }
}

const list = (keys) => keys.map((k) => FIELD[k].toLowerCase()).join(' and ')
const quote = (value) => value || '(empty)'

export function push({ dev, srv, log }, d) {
  const name = d === 'a' ? 'Phone A' : 'Phone B'
  const say = (text, flag) => log.push({ text: name + text, flag })
  const changed = Object.keys(FIELD).filter((k) => dev[d][k] !== BASE[k])
  srv.hot = {}
  if (!changed.length) return say(' had nothing to send.')
  if (srv.gone) {
    dev[d].say = 'Edit held'
    return say(' edited a job that no longer exists. Not applied, and flagged for a person to decide.', true)
  }
  const updated = []
  const same = []
  const clashes = []
  changed.forEach((k) => {
    const value = dev[d][k]
    if (srv.by[k] && srv[k] === value) same.push(k)
    else if (srv.by[k]) clashes.push([k, srv[k]])
    else updated.push(k)
    srv[k] = value
    srv.by[k] = name
    srv.hot[k] = 1
  })
  if (updated.length) say(' updated ' + list(updated) + (changed.length === 1 ? ' only.' : '.'))
  if (same.length) say(' sent the same ' + list(same) + '.')
  clashes.forEach(([k, old]) =>
    say(
      ' synced last, so its ' +
        list([k]) +
        (k === 'notes' ? ' stay' : ' stays') +
        ': ' +
        quote(srv[k]) +
        '. The audit log keeps "' +
        quote(old) +
        '".',
    ),
  )
  srv.v++
}

export function pull({ dev, srv, log }) {
  srv.hot = {}
  for (const d of ['a', 'b']) {
    if (srv.gone) dev[d].say ||= 'Job removed'
    else Object.assign(dev[d], { status: srv.status, notes: srv.notes })
  }
  if (!srv.gone) log.push({ text: 'Both phones now show the same job.' })
}
