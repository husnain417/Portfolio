/* The project pictures. Each one is public/img/<name>.webp at full width, plus <name>-960.webp. */
const SMALL_WIDTH = 960

/*
 * The width a picture is shown at: the case page's, which is the wider of the two places. The card and
 * the case page share it, so they pick the same file and the picture transition has nothing to load.
 * On very narrow phones the card crops to a 200px minimum height, which shows up to 320px of the width.
 */
const SIZES = [
  '(max-width: 360px) 320px',
  '(max-width: 640px) calc(100vw - 40px)',
  '(max-width: 1000px) calc(100vw - 48px)',
  '(max-width: 1599px) 65.5vw',
  '1040px',
].join(', ')

function picture(name, width, height) {
  const src = `/img/${name}.webp`
  // The small file rounds its height, so the shape is stated.
  const style = { aspectRatio: `${width} / ${height}` }
  return { srcSet: `/img/${name}-${SMALL_WIDTH}.webp ${SMALL_WIDTH}w, ${src} ${width}w`, sizes: SIZES, src, width, height, style }
}

export const PICTURES = {
  millos: picture('millos', 1611, 1070),
  olli: picture('olli', 1800, 1125),
  wearism: picture('wearism', 1800, 1204),
}
