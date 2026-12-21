const vscode = acquireVsCodeApi()
const vendor = document.body.dataset.vendor
const main = document.querySelector('main')
const get = (id) => document.getElementById(id)
const report = (error) => {
  const message = String(error)
  main.textContent = message
  vscode.postMessage({ type: 'error', message })
}
let pdfjs,
  worker,
  pdf,
  pages = [],
  zoom = 0,
  current = 1,
  serial = 0,
  loading,
  pending
function go(number, y = 0, highlight = false) {
  const page = pages[Math.max(1, Math.min(pages.length, Math.round(number))) - 1]
  if (!page) return
  const offset = y * page.scale
  main.scrollTop =
    page.el.offsetTop - main.offsetTop + offset - (highlight ? main.clientHeight * 0.35 : 12)
  if (highlight) {
    const marker = document.createElement('mark')
    marker.style.top = offset - 13 + 'px'
    page.el.append(marker)
    setTimeout(() => marker.remove(), 2600)
  }
}
function location() {
  const p = pages[current - 1]
  return {
    page: current,
    y: p ? Math.max(0, (main.scrollTop + main.offsetTop + 12 - p.el.offsetTop) / p.scale) : 0,
  }
}
async function overlay(p, page, token) {
  const viewport = page.getViewport({ scale: p.scale })
  const container = document.createElement('div')
  container.className = 'textLayer'
  container.style.setProperty('--total-scale-factor', p.scale)
  p.el.append(container)
  p.layer = new pdfjs.TextLayer({ container, viewport, textContentSource: page.streamTextContent() })
  await p.layer.render()
  const annotations = await page.getAnnotations()
  if (p.token !== token) return
  for (const a of annotations) {
    if (a.subtype !== 'Link' || !a.dest) continue
    const [x, y, r, b] = viewport.convertToViewportRectangle(a.rect)
    const link = document.createElement('a')
    link.title = 'Go to reference'
    Object.assign(link.style, {
      left: Math.min(x, r) + 'px',
      top: Math.min(y, b) + 'px',
      width: Math.abs(r - x) + 'px',
      height: Math.abs(b - y) + 'px',
    })
    link.onclick = async () => {
      const dest = typeof a.dest === 'string' ? await pdf.getDestination(a.dest) : a.dest
      if (!dest) return
      const index = Number.isInteger(dest[0]) ? dest[0] : await pdf.getPageIndex(dest[0])
      const top = dest[1]?.name === 'XYZ' ? dest[3] : null
      if (pages[index]) go(index + 1, top === null ? 0 : pages[index].h - top, top !== null)
    }
    p.el.append(link)
  }
}
async function paint(p) {
  const token = ++p.token
  try {
    const page = await pdf.getPage(p.n)
    if (token !== p.token) return
    const size = page.getViewport({ scale: 1 })
    if (size.width !== p.w || size.height !== p.h) {
      p.w = size.width
      p.h = size.height
      p.scale = zoom || Math.max(0.1, (main.clientWidth - 26) / p.w)
      p.el.style.width = p.w * p.scale + 'px'
      p.el.style.height = p.h * p.scale + 'px'
    }
    const density = Math.min(devicePixelRatio, 2, 4096 / Math.max(p.w * p.scale, p.h * p.scale))
    const viewport = page.getViewport({ scale: p.scale * density })
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    p.task = page.render({ canvasContext: canvas.getContext('2d'), viewport })
    await p.task.promise
    if (token !== p.token) return
    p.el.prepend(canvas)
    overlay(p, page, token).catch((e) => {
      if (p.token === token) console.warn(e)
    })
    if (current === p.n) vscode.postMessage({ type: 'render', pages: pages.length, page: p.n })
  } catch (err) {
    if (token === p.token && err.name !== 'RenderingCancelledException') report(err)
  }
}
function clear(p) {
  p.token++
  p.task?.cancel()
  p.layer?.cancel()
  p.el.replaceChildren()
  p.visible = false
}
function scroll() {
  if (!pages.length) return
  const top = main.scrollTop + main.offsetTop
  let active = 1
  for (const p of pages) {
    if (p.el.offsetTop <= top + main.clientHeight * 0.35) active = p.n
  }
  if (active !== current && pages[active - 1]?.el.querySelector('canvas'))
    vscode.postMessage({ type: 'render', pages: pages.length, page: active })
  current = active
  if (document.activeElement !== get('num')) get('num').value = current
  for (const p of pages) {
    const visible =
      p.el.offsetTop < top + main.clientHeight * 1.8 &&
      p.el.offsetTop + p.el.offsetHeight > top - main.clientHeight * 0.8
    if (visible && !p.visible) {
      p.visible = true
      paint(p)
    } else if (!visible && p.visible) clear(p)
  }
}
function layout(at = location(), highlight = false) {
  for (const p of pages) {
    clear(p)
    p.scale = zoom || Math.max(0.1, (main.clientWidth - 26) / p.w)
    p.el.style.width = p.w * p.scale + 'px'
    p.el.style.height = p.h * p.scale + 'px'
  }
  get('fit').textContent = zoom ? Math.round(zoom * 100) + '%' : 'Fit'
  go(at.page, at.y, highlight)
  scroll()
}
async function load({ data, at }) {
  if (!data) {
    if (at) {
      if (loading) pending = at
      else go(at.page, at.y, true)
    }
    return
  }
  const id = ++serial
  loading = true
  pending = at
  const doc = await pdfjs.getDocument({ data, worker, isEvalSupported: false, useWasm: false }).promise
  const { width: w, height: h } = (await doc.getPage(1)).getViewport({ scale: 1 })
  const next = Array.from({ length: doc.numPages }, (_, index) => {
    const n = index + 1
    const el = document.createElement('section')
    el.ondblclick = (e) => {
      const r = el.getBoundingClientRect()
      vscode.postMessage({
        type: 'edit',
        page: n,
        x: ((e.clientX - r.left) * pages[index].w) / r.width,
        y: ((e.clientY - r.top) * pages[index].h) / r.height,
      })
    }
    return { n, w, h, el, token: 0 }
  })
  if (id !== serial) return doc.destroy()
  const pos = pending || location()
  pages.forEach(clear)
  pdf?.destroy()
  pdf = doc
  pages = next
  main.replaceChildren(...pages.map((p) => p.el))
  get('total').textContent = '/ ' + pages.length
  get('num').max = pages.length
  loading = false
  layout(pos, !!pending)
}
function scale(by) {
  if (!pages.length) return
  zoom = by ? Math.min(4, Math.max(0.2, pages[0].scale * by)) : 0
  layout()
}
get('prev').onclick = () => go(current - 1)
get('next').onclick = () => go(current + 1)
get('fit').onclick = () => scale(0)
get('more').onclick = () => scale(1.2)
get('less').onclick = () => scale(1 / 1.2)
get('num').onchange = (e) => {
  go(+e.target.value)
  main.focus()
  scroll()
}
main.onscroll = scroll
let resize
window.onresize = () => {
  clearTimeout(resize)
  resize = setTimeout(() => layout(), 120)
}
try {
  // Fetch on the webview thread. Nested worker imports miss VS Code's resource
  // handler on some hosts, leading to a 30 s timeout before the first page.
  const [lib, res] = await Promise.all([
    import(vendor + '/pdf.min.mjs'),
    fetch(vendor + '/pdf.worker.min.mjs'),
  ])
  pdfjs = lib
  if (!res.ok) throw Error('PDF worker: ' + res.status)
  const url = URL.createObjectURL(new Blob([await res.arrayBuffer()], { type: 'text/javascript' }))
  worker = new pdfjs.PDFWorker({ port: new Worker(url, { type: 'module' }) })
  window.addEventListener('pagehide', () => URL.revokeObjectURL(url))
  window.onmessage = (e) => load(e.data).catch(report)
  vscode.postMessage({ type: 'ready' })
} catch (err) {
  report(err)
}
