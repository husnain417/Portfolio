import { G, LAYERS, NAMES, VB, py } from '../data/layers'

/* The flat drawing of the stack, as markup: the fallback for the 3D scene and the small stacks. */

/* One rounded diamond with its side face under it. */
function plate(cx, cy, top, side, line, strokeWidth) {
  const a = G.dw * 0.965 // half width
  const b = a * G.sin // half height
  const thickness = G.thick * G.cos
  const q = 0.16 // how round the corners are

  const outline = (offset) => {
    const y = cy + offset
    return [
      `M${cx - a * (1 - q * 0.5)} ${y - b * q * 0.5}`,
      `L${cx - a * q} ${y - b * (1 - q)}`,
      `Q${cx} ${y - b} ${cx + a * q} ${y - b * (1 - q)}`,
      `L${cx + a * (1 - q * 0.5)} ${y - b * q * 0.5}`,
      `Q${cx + a} ${y} ${cx + a * (1 - q * 0.5)} ${y + b * q * 0.5}`,
      `L${cx + a * q} ${y + b * (1 - q)}`,
      `Q${cx} ${y + b} ${cx - a * q} ${y + b * (1 - q)}`,
      `L${cx - a * (1 - q * 0.5)} ${y + b * q * 0.5}`,
      `Q${cx - a} ${y} ${cx - a * (1 - q * 0.5)} ${y - b * q * 0.5}`,
      'Z',
    ].join('')
  }

  return (
    `<path d="${outline(thickness)}" style="fill:${side}"/>` +
    `<path d="${outline(0)}" style="fill:${top};stroke:${line};stroke-width:${strokeWidth}"/>`
  )
}

/* p null means everything, softly. wide is the viewBox width when the labels sit beside it. */
export function stackSVG(p, wide) {
  const x = G.slot
  const top = py(G.top - 0.3)
  const bottom = py(G.bot + 0.2)
  const loopColor = !p || p.ai ? 'var(--acc)' : 'var(--strong)'
  const width = wide || G.dw * 2 + G.slide + 0.1
  const loopStroke = `style="stroke:${loopColor}" stroke-width=".07"`

  let svg = `<svg viewBox="${[VB.x0, VB.y0, width, VB.h].join(' ')}" preserveAspectRatio="xMinYMin meet" aria-hidden="true">`
  // the loop's lower bend, behind the plates
  svg += `<path d="M${-x} ${bottom}Q${-x} ${bottom + 0.3} 0 ${bottom + 0.3}T${x} ${bottom}" fill="none" ${loopStroke}/>`
  for (let i = 0; i < 5; i++) {
    const on = !p || p[LAYERS[i]]
    const cx = p && on ? G.slide : 0
    const cy = py(i * G.gap)
    svg += plate(
      cx,
      cy,
      on ? 'var(--p-top)' : 'var(--p-dim)',
      p && on ? 'var(--acc)' : on ? 'var(--p-side)' : 'var(--p-dimside)',
      on ? 'var(--p-edge)' : 'var(--p-dimside)',
      wide ? 0.02 : 0.045,
    )
    // the loop's two uprights, up to the next plate
    const next = i < 4 ? py((i + 1) * G.gap) + G.thick : top
    svg += `<path d="M${-x} ${cy}V${next}M${x} ${cy}V${next}" ${loopStroke}/>`
  }
  svg += `<path d="M${-x} ${top}Q${-x} ${top - 0.3} 0 ${top - 0.3}T${x} ${top}" fill="none" ${loopStroke}/>`
  return `${svg}</svg>`
}

const toolList = (p) =>
  '<ul>' +
  ['ai', ...[...LAYERS].reverse()]
    .filter((k) => p[k])
    .map((k) => '<li><b>' + NAMES[k] + '</b> <span>' + p[k] + '</span></li>')
    .join('') +
  '</ul>'

/* A stack w pixels wide with its list of tools. */
export const small = (p, w) =>
  stackSVG(p).replace('<svg', '<svg width="' + w + '" height="' + Math.round((w * VB.h) / (G.dw * 2 + G.slide + 0.1)) + '"') + toolList(p)
