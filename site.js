// The page reads fine without this: it adds the frame picker and the turning globe.
document.getElementById('year').textContent = Math.max(2026, new Date().getFullYear())

const scene = document.getElementById('scene')
const label = document.getElementById('frame-label')
const buttons = [...document.querySelectorAll('[data-frame]')]
const names = { black: 'a black', white: 'a white', natural: 'a natural wood' }
document.querySelector('figcaption').hidden = false
for (const button of buttons) {
  button.addEventListener('click', () => {
    const frame = button.dataset.frame
    scene.src = `/renders/${frame}-frame-front.jpg`
    scene.alt = `A square satellite print of Earth in ${names[frame]} frame with a wide white mount, hanging on a pale wall`
    label.textContent = `${frame[0].toUpperCase()}${frame.slice(1)} frame`
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === button))
  })
}

// The pixel globe, from the storefront's FooterGlobe.tsx.
// Coastlines: NASA Blue Marble, sampled at 768 × 384.
function readMap(image) {
  const surface = document.createElement('canvas')
  const w = (surface.width = image.naturalWidth)
  const h = (surface.height = image.naturalHeight)
  const ctx = surface.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(0, 0, w, h).data
  return (lon, lat) => {
    const x = Math.floor((lon / (2 * Math.PI) + 1.5) * w) % w
    const y = Math.min(h - 1, Math.floor((0.5 - lat / Math.PI) * h))
    return data[4 * (y * w + x)] > 115
  }
}

function project(size) {
  const tilt = (16 * Math.PI) / 180
  const sin = Math.sin(tilt), cos = Math.cos(tilt)
  const points = []
  for (let j = 0; j < size; j++) {
    const y = 1 - (2 * j + 1) / size
    for (let i = 0; i < size; i++) {
      const x = (2 * i + 1) / size - 1
      const depth = 1 - x * x - y * y
      if (depth <= 0) continue
      const z = Math.sqrt(depth)
      points.push({
        i, j, z,
        lat: Math.asin(y * cos + z * sin),
        lon: Math.atan2(x, z * cos - y * sin),
        light: -0.52 * x + 0.46 * y + 0.73 * z,
      })
    }
  }
  return points
}

function painter(ctx, land) {
  const points = project(ctx.canvas.width)
  const ocean = ['#173762', '#1c497b', '#23619b', '#327bb0', '#509acc']
  const coast = ['#205254', '#306e68', '#4b8f77', '#73ac86', '#accf95']
  return (turn) => {
    for (const { i, j, lat, lon, light, z } of points) {
      const longitude = lon + turn
      const shade = Math.max(0, Math.min(4, Math.floor(light * 3.8 + 0.6)))
      const a = longitude + turn * 0.14
      const swirl = Math.sin(24 * lat + 2 * Math.sin(4 * a + 3 * lat) + Math.cos(9 * a - 2 * lat))
      const cloud = swirl + 0.5 * Math.cos(7 * a + 8 * lat) + 0.25 * Math.sin(17 * a - 23 * lat)
      ctx.fillStyle =
        Math.abs(lat) > 1.34 || cloud > 1.25
          ? light > 0.62 ? '#edf8f3' : light > 0.25 ? '#b0d4df' : '#5a87a4'
          : z < 0.26 && light > 0.08 ? '#90c9df' : land(longitude, lat) ? coast[shade] : ocean[shade]
      ctx.fillRect(i, j, 1, 1)
    }
  }
}

const canvas = document.getElementById('globe')
const control = document.getElementById('globe-control')
const still = matchMedia('(prefers-reduced-motion: reduce)')
const map = new Image()
let draw, timer, visible = false, paused = false, turn = -1.37

function sync() {
  clearInterval(timer)
  control.hidden = !draw || still.matches
  if (!draw || !visible || paused || document.hidden || still.matches) return
  timer = setInterval(() => {
    turn = (turn + 0.008) % (Math.PI * 2)
    draw(turn)
  }, 170)
}

map.onload = () => {
  draw = painter(canvas.getContext('2d'), readMap(map))
  draw(turn)
  sync()
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  if (visible && !map.src) map.src = '/land-coverage.png'
  sync()
}).observe(canvas)
still.addEventListener('change', sync)
document.addEventListener('visibilitychange', sync)
control.addEventListener('click', () => {
  paused = !paused
  control.setAttribute('aria-label', paused ? 'Play Earth rotation' : 'Pause Earth rotation')
  control.querySelector('path').setAttribute('d', paused ? 'M3 1L15 8L3 15Z' : 'M3 2h3v12H3zM10 2h3v12h-3z')
  sync()
})
