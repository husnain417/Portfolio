/* A dot that travels from one box to another, shared by the diagrams and the sync demo. */
export const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export function travel(host, a, b, ms, signal) {
  if (signal?.aborted) return Promise.resolve()
  const h = host.getBoundingClientRect()
  const dot = document.createElement('i')
  dot.className = 'dot'
  dot.setAttribute('aria-hidden', 'true')
  host.appendChild(dot)
  const at = (p) => `translate(${p[0] - h.left}px,${p[1] - h.top}px)`
  const move = dot.animate([{ transform: at(a) }, { transform: at(b) }], { duration: ms, easing: 'ease-in-out', fill: 'both' })
  const cancel = () => move.cancel()
  signal?.addEventListener('abort', cancel, { once: true })
  // A cancelled animation rejects; the dot goes either way.
  return move.finished
    .catch(() => {})
    .then(() => {
      signal?.removeEventListener('abort', cancel)
      dot.remove()
    })
}

/* where two boxes face each other */
export function ends(a, b) {
  const A = a.getBoundingClientRect()
  const B = b.getBoundingClientRect()
  if (B.left >= A.right) {
    const y = A.top + A.height / 2
    return [
      [A.right, y],
      [B.left, y],
    ]
  }
  if (B.right <= A.left) {
    const y = A.top + A.height / 2
    return [
      [A.left, y],
      [B.right, y],
    ]
  }
  const tall = A.width <= B.width ? A : B
  const x = innerWidth > 1000 ? tall.left + tall.width / 2 : tall.left + 29
  return B.top >= A.bottom
    ? [
        [x, A.bottom],
        [x, B.top],
      ]
    : [
        [x, A.top],
        [x, B.bottom],
      ]
}
