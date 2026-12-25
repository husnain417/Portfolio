/* The three concept screens, copied from the prototype's builder so the DOM is the same. */

const el = (classes, content) => '<span class="' + classes + '">' + (content || '') + '</span>'

const icon = (paths, classes) => '<svg class="ic ' + (classes || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>'

const ICONS = {
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5.3 1.6 1 2.3 2 2.5C9.500 8.500 10.500 5 12 3z"/>',
  drop: '<path d="M12 3.500c3.500 4 6 7 6 10.500a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-10.500z"/>',
  heat: '<path d="M5 6v13M9.700 6v13M14.300 6v13M19 6v13M5 9h14M5 16h14"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',
  map: '<path d="M9 4 3.500 6.500v13L9 17l6 3 5.500-2.500v-13L15 7 9 4zM9 4v13M15 7v13"/>',
  sync: '<path d="M4 12a8 8 0 0 1 14-5.200L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.200L4 15M4 20v-5h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>',
  off: '<path d="M7 18h10a4 4 0 0 0 1.500-7.700A6.500 6.500 0 0 0 7 8.500 4.800 4.800 0 0 0 7 18zM4 3l16 18"/>',
  pin: '<path d="M12 21s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
  call: '<path d="M6 4h3l1.500 4.500L8.500 10a11 11 0 0 0 5.500 5.500l1.500-2L20 15v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M4 5h16v11H10l-4.500 3.500V16H4z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  check: '<path d="M5 12.500 10 17l9-10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.200"/>',
  warn: '<path d="M12 4 2.500 20h19zM12 10v5M12 17.500h.01"/>',
}

/* The phone's status bar; online draws the signal at full strength. */
function statusBar(online) {
  const signal =
    '<path d="M1 9V7M4 9V5.500M7 9V4M10 9V2" stroke="currentColor" stroke-width="1.800" fill="none"' +
    (online ? '' : ' opacity=".35"') +
    '/>'
  const battery =
    '<rect x="14" y="2" width="9.500" height="6.500" rx="1.800" fill="none" stroke="currentColor" stroke-width=".9"/>' +
    '<rect x="15.300" y="3.300" width="5.500" height="3.900" rx=".8" fill="currentColor"/>' +
    '<path d="M24.800 4.300v2" stroke="currentColor"/>'
  return el('sb', '<i>9:41</i>' + el('isl') + '<i><svg viewBox="0 0 26 10" aria-hidden="true">' + signal + battery + '</svg></i>')
}

const phone = (classes, screen) => el('ph ' + classes, el('scr', screen + el('home')))

function tabBar(current) {
  const tabs = [
    ['list', 'Jobs'],
    ['map', 'Map'],
    ['sync', 'Sync'],
    ['user', 'Me'],
  ]
  const items = tabs.map(([name, label]) => {
    const badge = name === 'sync' && current !== 'Sync' ? el('bdg', '2') : ''
    return el('tab' + (label === current ? ' cur' : ''), icon(ICONS[name]) + badge + el('', label))
  })
  return el('tabs2', items.join(''))
}

function jobRow({ iconName, tile, title, address, status, statusClass, time, detail, notSent }) {
  const waiting = notSent ? el('wait2', icon(ICONS.off) + 'Not sent') : ''
  return el(
    'jb',
    el('tile ' + tile, icon(ICONS[iconName])) +
      el('jm', el('t', title) + el('m', address) + el('jf', el('pill ' + statusClass, status) + waiting)) +
      el('jx', el('t', time) + el('m', detail)),
  )
}

const weekDays = [
  ['Mon', '14'],
  ['Tue', '15'],
  ['Wed', '16'],
  ['Thu', '17'],
  ['Fri', '18'],
]
  .map(([day, date], i) => el('day' + (i === 2 ? ' cur' : ''), el('m', day) + el('t', date)))
  .join('')

/* Screen 1: the day's jobs, offline. */
const jobsScreen = phone(
  'p1',
  el(
    'hd',
    statusBar() +
      el('hi', el('', el('m', 'Wednesday 16 July') + el('big', 'Good morning, Sam')) + el('av', 'SK')) +
      el('sum', el('srow', el('t', '1 of 4 jobs done') + el('m', 'Next at 11:30')) + el('pg', el('pf'))),
  ) +
    el('ofl', icon(ICONS.off) + el('', el('t', 'You are offline') + el('m', '2 changes saved on this phone'))) +
    el('days', weekDays) +
    jobRow({
      iconName: 'flame',
      tile: 'o',
      title: 'Boiler service',
      address: '14 Elm Road',
      time: '09:00',
      detail: 'Done 10:12',
      status: 'Done',
      statusClass: 'ok',
      notSent: true,
    }) +
    jobRow({
      iconName: 'drop',
      tile: 'b',
      title: 'Leak repair',
      address: '3 Mill Lane',
      time: '11:30',
      detail: '2.4 km',
      status: 'On site',
      statusClass: 'go',
    }) +
    jobRow({
      iconName: 'heat',
      tile: 'v',
      title: 'Radiator fitting',
      address: '27 High Street',
      time: '14:00',
      detail: '5.1 km',
      status: 'Scheduled',
      statusClass: '',
    }) +
    el('fab', icon(ICONS.plus)) +
    tabBar('Jobs'),
)

const mapArt =
  '<svg class="mapart" viewBox="0 0 280 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
  '<rect width="280" height="150" fill="#e3ebdf"/>' +
  '<path d="M0 96c60-14 110 8 160-10s80-30 120-26v90H0z" fill="#d3e2cc"/>' +
  '<path d="M196 0c-6 30 14 44 8 74s-22 40-18 76h40c-6-34 14-44 18-74S230 34 236 0z" fill="#b9d6ea"/>' +
  '<g fill="#f3f1ea">' +
  '<rect x="16" y="14" width="42" height="26" rx="3"/>' +
  '<rect x="70" y="10" width="34" height="30" rx="3"/>' +
  '<rect x="18" y="58" width="34" height="22" rx="3"/>' +
  '<rect x="118" y="16" width="44" height="24" rx="3"/>' +
  '<rect x="116" y="60" width="38" height="24" rx="3"/>' +
  '<rect x="66" y="106" width="44" height="26" rx="3"/>' +
  '<rect x="250" y="80" width="30" height="30" rx="3"/>' +
  '</g>' +
  '<path d="M0 48h280M62 0v150M110 0v150M0 94l280-8" stroke="#fff" stroke-width="8" fill="none"/>' +
  '<path d="M12 94l98-3V48h64" stroke="#1b57d0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<circle cx="12" cy="94" r="6" fill="#fff" stroke="#1b57d0" stroke-width="4"/>' +
  '</svg>'

const progressStep = (label, classes) => el('st ' + classes, el('sd', classes === 'dn' ? icon(ICONS.check) : '') + el('m', label))

const checkItem = (label, done) => el('ck' + (done ? ' dn' : ''), el('cb', done ? icon(ICONS.check) : '') + el('', label))

/* Screen 2: one job, with its map, checklist and photos. */
const jobScreen = phone(
  'p2',
  el('mp', mapArt + statusBar() + el('rb', icon(ICONS.back)) + el('mk', icon(ICONS.pin))) +
    el(
      'sheet',
      el('grab') +
        el('tr', el('', el('big', 'Boiler service') + el('m', '14 Elm Road, 09:00')) + el('pill ok', 'Done')) +
        el(
          'cust',
          el('av s', 'RH') + el('', el('t', 'R. Hughes') + el('m', 'Customer')) + el('rbt', icon(ICONS.call)) + el('rbt', icon(ICONS.chat)),
        ) +
        el('steps', progressStep('Travelling', 'dn') + progressStep('On site', 'dn') + progressStep('Done', 'dn')) +
        el('lab', 'Checklist') +
        checkItem('Test pressure valve', true) +
        checkItem('Clean burner', true) +
        el('lab', 'Photos') +
        el('phs', el('pc a') + el('pc b') + el('pc add', icon(ICONS.cam))) +
        el('nt', el('t', 'Dog in the yard') + el('wait2', icon(ICONS.off) + 'Not sent')),
    ) +
    el('pfoot', el('cta2', 'Save on this phone')),
)

const sentRow = (title, note) => el('sn', el('okd', icon(ICONS.check)) + el('', el('t', title) + el('m', note)) + el('m tm', 'Now'))

const sendRing =
  '<svg viewBox="0 0 80 80" aria-hidden="true">' +
  '<circle cx="40" cy="40" r="33" fill="none" stroke="#e4e9ef" stroke-width="7"/>' +
  '<circle cx="40" cy="40" r="33" fill="none" stroke="#1c8a55" stroke-width="7" stroke-linecap="round" stroke-dasharray="138 208" transform="rotate(-90 40 40)"/>' +
  '</svg>'

/* Screen 3: back online, sending changes, with one conflict to settle. */
const syncScreen = phone(
  'p3',
  statusBar(true) +
    el('ttl', el('big', 'Sync') + el('onl', 'Online')) +
    el('ring', sendRing + el('rt', el('big', '2 of 3') + el('m', 'sent'))) +
    sentRow('Boiler service', 'Status and notes') +
    sentRow('Leak repair', 'Merged with an office edit') +
    el(
      'cf',
      el('cfh', icon(ICONS.warn) + el('t', 'Tap replacement')) +
        el('m', 'The office deleted this job while you were offline.') +
        el('vs', el('vb', el('m', 'Your edit') + el('t', 'Done')) + el('vb x', el('m', 'Office') + el('t', 'Deleted'))) +
        el('two', el('cta2 lt', 'Discard') + el('cta2', 'Ask the office')),
    ) +
    tabBar('Sync'),
)

export default jobsScreen + jobScreen + syncScreen
