/* The download is encrypted. A code is turned into a key here, in the browser, and nothing typed on this page is sent anywhere. */
{
const $ = (q) => document.querySelector(q), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const FEATURES = [
  ['Yours', 'Make the front page yours', 'layouts', 'Pick from dozens of layouts, from one big number to a page of floating bubbles. Not sure? Press Surprise me. You can also drag the parts around yourself.'],
  ['Ask', 'Ask it anything', 'ask', '"How risky is my portfolio?" ALPHA answers from what you hold and lists what it checked, so you can see where an answer comes from.'],
  ['Find', 'Describe a company, find the stock', 'find', 'Type what you mean, like "companies that build nuclear reactors". It searches what companies say they do and shows you the sentence that matched.'],
  ['Draw', 'Watch it draw the chart', 'draw', 'Trendlines, support, volume and patterns, one at a time while you watch. At the end it says which way the chart leans, and counts the reasons.'],
  ['Argue', 'Hear six analysts argue', 'committee', 'Six built-in analysts score a stock from different angles, debate it and vote. You see who disagreed and why.'],
  ['Crash', 'See what a crash would do', 'risk', 'Replay 2020, 2022 and other falls on the stocks you hold today. It shows what you might have lost and the gain needed to recover.'],
  ['Check', 'Check its record', 'called', 'Every call is saved with the time and price when it was made. They can\'t be edited later, and the misses stay.'],
]
const el = (t, o, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e }
const N = FEATURES.length, does = $('#does'), dive = $('.dive'), nav = $('#nav')
const cards = FEATURES.map(([word, name, file, text], i) => {
  const v = el('video', { src: `media/${file}.mp4`, poster: `media/${file}.jpg`, preload: 'none', muted: true, loop: true, playsInline: true, controls: calm })
  const big = el('strong', { textContent: word, ariaHidden: 'true' }), win = el('div', { className: 'window' }, v), cap = el('div', { className: 'cap' }, el('h3', { textContent: name }), el('p', { textContent: text }))
  big.style.setProperty('--n', Math.max(word.length, 4))
  $('#deck').append(el('article', {}, big, win, cap))
  const dot = el('button', { type: 'button', ariaLabel: name, onclick: () => scrollTo({ top: does.offsetTop + (does.offsetHeight - innerHeight) * (i + .5) / N, behavior: 'smooth' }) })
  $('#dots').append(dot)
  return { v, big, win, cap, dot, box: win.parentNode }
})
const fill = $('#fill'), words = fill.textContent.split(' ').map((w) => el('span', { textContent: w }))
fill.replaceChildren(...words.flatMap((w) => [w, ' ']))
const mid = (x) => Math.min(1, Math.max(0, x)), ease = (x) => x * x * (3 - 2 * x)
let now = -1, due = false, was = scrollY, up = true, soft = scrollY, last = 0, M = null
const app = dive.querySelector('.window'), night = dive.querySelector('.night'), ribbon = $('.hero .ribbon'), top0 = (e) => e.getBoundingClientRect().top + scrollY
// Sizes are read once, and again when something changes shape, so scrolling only has to draw.
const measure = () => {
  const h = innerHeight, r = (e) => [top0(e), e.offsetHeight]
  M = { h, vw: innerWidth, dive: r(dive), does: r(does), fill: r(fill), full: Math.max(innerWidth / app.offsetWidth, h / app.offsetHeight) * 1.04, dark: [...document.querySelectorAll('.hero,.dive,.get,footer,.screen,.fresh,.proof')].map(r) }
}
const frame = (at0) => {
  due = false
  const h = M.h, real = scrollY, dt = Math.min(64, at0 && last ? at0 - last : 16); last = at0 || 0
  // The picture follows the page like something with weight: it eases toward where you are instead of jumping with each notch of the wheel.
  soft = calm || Math.abs(real - soft) > h * 2.5 || Math.abs(real - soft) < .4 ? real : soft + (real - soft) * (1 - Math.exp(-dt / 95))
  const y = soft
  if (soft !== real) ask()
  if (!calm) {
    if (y < h * 1.1) ribbon.style.transform = `translate3d(0,${y * .16}px,0) rotate(${y / h * 5}deg)`
    // going inside
    const p = mid((y - M.dive[0] + h * .35) / (M.dive[1] - h * .65))
    if (y < M.does[0] + h) {
      const g = ease(mid(p / .72))
      app.style.transform = `perspective(1600px) rotateX(${(1 - g) * 16}deg) scale(${1 + (M.full - 1) * g})`; app.style.opacity = 1 - ease(mid((p - .8) / .2)); night.style.opacity = ease(mid((p - .5) / .3))
    }
    // the deck: each card rests for a while, then swings past as the next one comes forward
    const t = mid((y - M.does[0]) / (M.does[1] - h)) * N - .5, at = Math.min(N - 1, Math.max(0, Math.round(t)))
    const s = Math.min(N - 1, Math.max(0, Math.floor(t) + ease(mid((t - Math.floor(t) - .22) / .56))))
    cards.forEach((c, i) => {
      const d = i - s, side = i % 2 ? 1 : -1, near = 1 - mid(Math.abs(d))
      c.box.style.visibility = d > -1 && d < 1.9 ? 'visible' : 'hidden'; c.box.style.zIndex = N - i; c.box.style.pointerEvents = i === at ? 'auto' : 'none'
      c.win.style.transform = d >= 0 ? `translate3d(${side * Math.min(d, 1.4) * 52}%,${d * 4}%,0) scale(${1 - .42 * Math.min(d, 1.4)})` : `translate3d(${side * d * -46}%,${d * 62}%,0) rotate(${side * d * -7}deg) scale(${1 - d * .16})`
      c.win.style.opacity = d >= 0 ? 1 - mid((d - 1) / .7) : 1 - mid((-d - .45) / .5)
      c.cap.style.opacity = c.big.style.opacity = mid(near * 2.4 - 1.4); c.big.style.transform = `translate3d(${d * 34}%,0,0)`
    })
    const seen = y > M.does[0] - h * .5 && y < M.does[0] + M.does[1] - h * .4 ? at : -1
    if (seen !== now) { now = seen; cards.forEach((c, i) => { c.dot.setAttribute('aria-current', i === at); if (now >= 0 && Math.abs(i - now) === 1 && c.v.preload !== 'auto') c.v.preload = 'auto'; i === now ? c.v.play().catch(() => {}) : c.v.pause() }) }
    const k = mid((h * .82 - M.fill[0] + y) / (M.fill[1] + h * .3)) * words.length
    words.forEach((w, i) => w.classList.toggle('on', i < k))
  }
  // The menu steps aside while you scroll down and comes back when you scroll up.
  const held = !calm && real >= M.does[0] - 4 && real <= M.does[0] + M.does[1] - h + 4
  if (Math.abs(real - was) > 3) { up = real < was; was = real }
  nav.classList.toggle('away', !held && !up && y > 120); nav.classList.toggle('solid', !held && y > 120)
  nav.classList.toggle('dark', M.dark.some(([a, n]) => real + 40 > a && real + 40 < a + n) || (real > (calm ? M.does[0] - 40 : M.dive[0] + (M.dive[1] - h) * .42) && real < M.does[0] + M.does[1] - 40))
}
const ask = () => { if (!due) { due = true; requestAnimationFrame(frame) } }
measure(); soft = scrollY; frame()
addEventListener('scroll', ask, { passive: true }); new ResizeObserver(() => { measure(); ask() }).observe(document.body); addEventListener('resize', () => { measure(); ask() })
// Parts of the page settle in the first time you reach them.
if (!calm) {
  const come = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('here'); come.unobserve(e.target) } }), { rootMargin: '0px 0px -9% 0px' })
  document.querySelectorAll('.fresh>h2,.fresh>.lead,.views img,.daily,.proof>h2,.proof>.lead,.grew p,.plot,.pair>div,.doubt,.honest h2,figure,.under,.wont h2,dl div,.screen,.card,.steps h2,.os,li,.questions h2,details,footer p,.huge').forEach((e) => {
    if (e.getBoundingClientRect().top < innerHeight) return
    e.classList.add('come'); e.style.setProperty('--i', Math.min([...e.parentNode.children].indexOf(e), 5)); come.observe(e)
  })
}
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (calm) return; e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause() }), { threshold: .1 })
document.querySelectorAll('[data-auto]').forEach((v) => seen.observe(v))

// The test behind "Six-month leaders": every number comes from the saved simulation in media/leaders.json.
{
  const proof = $('.proof'), curve = $('#curve'), falls = $('#falls'), hair = $('#hair'), hint = $('#hint'), veil = $('#veil'), css = getComputedStyle(proof)
  const LINES = [['avg', 'Average stock', '--avg'], ['qqq', 'QQQ', '--qqq'], ['spy', 'SPY', '--spy'], ['s', 'The rule, simulated', '--rule']].map(([k, name, c]) => ({ k, name, ink: css.getPropertyValue(c).trim() }))
  const pc = (v, d = 1) => `${v < 0 ? '\u2212' : '+'}${Math.abs(v * 100).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}%`
  const day = (s, o = { month: 'short', day: 'numeric', year: 'numeric' }) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-US', { ...o, timeZone: 'UTC' })
  const set = (c) => { const w = c.clientWidth, h = c.clientHeight, r = Math.min(3, devicePixelRatio || 1); if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r) } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.font = '500 13px Geist,"Segoe UI",sans-serif'; g.textBaseline = 'middle'; g.lineJoin = 'round'; return [g, w, h] }
  const start = (D) => {
    const n = D.days.length, first = (y) => D.days.findIndex((d) => d.startsWith(y)), last = (y) => D.days.findLastIndex((d) => d.startsWith(y))
    let view = [0, n - 1], at = null, year = null, run = 0, geo = null
    const base = (k, a) => (a > 0 ? D[k][a - 1] : 1), out = $('#read'), vals = {}
    const when = el('em', {}); [...LINES].reverse().forEach((l) => { const b = el('b', {}), i = el('i', {}); i.style.background = l.ink; vals[l.k] = b; out.append(el('span', {}, i, `${l.name} `, b)) }); out.append(when)
    const low = D.s.reduce((o, v, i) => { if (v > o.top) { o.top = v; o.t = i } if (v / o.top - 1 < o.d) { o.d = v / o.top - 1; o.a = o.t; o.z = i } return o }, { top: 1, t: 0, d: 0, a: 0, z: 0 })
    const draw = () => {
      const [g, w, h] = set(curve), [a, z] = view, a0 = Math.round(a), small = w < 620, R = small ? 58 : 74, B = 30, T = 14, W = w - R, H = h - B - T
      const x = (i) => (i - a) / Math.max(1, z - a) * W, step = Math.max(1, Math.floor((z - a) / W)), bs = Object.fromEntries(LINES.map((l) => [l.k, base(l.k, a0)]))
      let lo = 0, hi = 0
      for (let i = a0; i <= z; i++) for (const l of LINES) { const v = D[l.k][i] / bs[l.k] - 1; if (v < lo) lo = v; if (v > hi) hi = v }
      const raw = (hi - lo) / 5, mag = 10 ** Math.floor(Math.log10(raw)), tick = [1, 2, 2.5, 5, 10].map((q) => q * mag).find((q) => q >= raw); hi += (hi - lo) * .06; lo -= (hi - lo) * .05
      const y = (v) => T + (hi - v) / (hi - lo) * H
      geo = { a, z, W, y, bs, x }
      if (low.a < z && low.z > a) { const p = Math.max(0, x(low.a)), q = Math.min(W, x(low.z)); g.fillStyle = 'rgb(226 118 104/.13)'; g.fillRect(p, T, q - p, H); g.fillStyle = '#EDA398'; g.textAlign = q > W * .6 ? 'right' : 'left'; g.fillText(`Worst fall, ${pc(low.d, 0)}`, q > W * .6 ? p - 8 : q + 8, T + 12) }
      g.lineWidth = 1; g.textAlign = 'left'
      for (let v = Math.ceil(lo / tick) * tick; v < hi; v += tick) { const zero = Math.abs(v) < tick / 9; g.strokeStyle = zero ? 'rgb(244 240 232/.42)' : 'rgb(244 240 232/.1)'; g.beginPath(); g.moveTo(0, y(v)); g.lineTo(W, y(v)); g.stroke(); g.fillStyle = '#A8A196'; g.fillText(zero ? '0%' : pc(v, 0), W + 10, y(v)) }
      // months or years along the bottom, never closer than the words are wide
      g.textAlign = 'left'; let used = -99; const years = z - a > 420
      for (let i = Math.ceil(a) + 1; i <= z; i++) { const k = years ? 4 : 7; if (D.days[i].slice(0, k) !== D.days[i - 1].slice(0, k)) { const p = x(i), t = years ? D.days[i].slice(0, 4) : day(D.days[i], { month: 'short' }); if (p - used > (small ? 44 : 58) && p < W - 28) { g.fillText(t, p, h - 10); used = p } } }
      const end = z
      for (const l of LINES) {
        g.beginPath(); for (let i = a0; i <= end; i += step) { const p = x(i), q = y(D[l.k][i] / bs[l.k] - 1); i === a0 ? g.moveTo(p, q) : g.lineTo(p, q) } const e = Math.floor(end); g.lineTo(x(e), y(D[l.k][e] / bs[l.k] - 1))
        if (l.k === 's') { const e2 = x(e); g.save(); const f = new Path2D(); for (let i = a0; i <= end; i += step) f.lineTo(x(i), y(D.s[i] / bs.s - 1)); f.lineTo(e2, y(D.s[e] / bs.s - 1)); f.lineTo(e2, y(0)); f.lineTo(0, y(0)); const c = g.createLinearGradient(0, T, 0, T + H); c.addColorStop(0, 'rgb(203 165 92/.3)'); c.addColorStop(1, 'rgb(203 165 92/0)'); g.fillStyle = c; g.fill(f); g.restore() }
        g.strokeStyle = l.ink; g.lineWidth = l.k === 's' ? 3 : 2; g.setLineDash(l.k === 'avg' ? [5, 4] : []); g.stroke(); g.setLineDash([])
      }
      const i = at ?? Math.round(end)
      LINES.forEach((l) => { const v = D[l.k][i] / bs[l.k] - 1; vals[l.k].textContent = pc(v); if (at !== null) { g.beginPath(); g.arc(x(i), y(v), 5, 0, 7); g.fillStyle = l.ink; g.fill(); g.strokeStyle = '#100F0E'; g.lineWidth = 2; g.stroke() } })
      when.textContent = at !== null ? day(D.days[i]) : `${day(D.days[a0])} to ${day(D.days[Math.round(z)])}`
      hair.hidden = at === null; if (at !== null) hair.style.transform = `translate3d(${x(i)}px,0,0)`
      curve.setAttribute('aria-valuemin', 0); curve.setAttribute('aria-valuemax', n - 1); curve.setAttribute('aria-valuenow', i); curve.setAttribute('aria-valuetext', `${day(D.days[i])}: ${[...LINES].reverse().map((l) => `${l.name} ${vals[l.k].textContent}`).join(', ')}`)
    }
    const under = () => {
      const [g, w, h] = set(falls), R = 52, W = w - R, H = h - 40, lo = -.5, y = (v) => 8 + v / lo * H
      g.textAlign = 'left'; for (const v of [0, -.2, -.4]) { g.strokeStyle = `rgb(244 240 232/${v ? .1 : .42})`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y(v)); g.lineTo(W, y(v)); g.stroke(); g.fillStyle = '#A8A196'; g.fillText(v ? pc(v, 0) : '0%', W + 8, y(v)) }
      let used = -99; for (let i = 1; i < n; i++) if (D.days[i].slice(0, 4) !== D.days[i - 1].slice(0, 4)) { const p = i / (n - 1) * W; if (p - used > 40 && p < W - 28) { g.fillText(D.days[i].slice(0, 4), p, h - 12); used = p } }
      for (const l of [LINES[3], LINES[2]]) { let top = 1; const f = new Path2D(); D[l.k].forEach((v, i) => { top = Math.max(top, v); f.lineTo(i / (n - 1) * W, y(v / top - 1)) }); if (l.k === 's') { const c = new Path2D(f); c.lineTo(W, y(0)); c.lineTo(0, y(0)); g.fillStyle = 'rgb(203 165 92/.24)'; g.fill(c) } g.strokeStyle = l.ink; g.lineWidth = 2; g.stroke(f) }
    }
    const glide = (ms, put) => { const me = ++run, t0 = performance.now(); if (calm) { put(1); draw(); return } const go = (t) => { if (me !== run) return; const q = Math.min(1, Math.max(0, (t - t0) / ms)); put(q); draw(); if (q < 1) requestAnimationFrame(go) }; requestAnimationFrame(go) }
    const bars = []
    const show = (y) => {
      year = y === year ? null : y; at = null; veil.className = 'off'
      const from = view, to = year ? [first(`${year}`), last(`${year}`)] : [0, n - 1]
      bars.forEach((b) => b.setAttribute('aria-pressed', b.dataset.y === `${year}`)); hint.replaceChildren(...(year ? [`Showing ${year} on its own, from 0%. `, el('button', { type: 'button', textContent: 'Show all seven years', onclick: () => show(year) })] : ['Move across the chart to see any day.']))
      glide(650, (q) => { const e = q === 1 ? 1 : 1 - (1 - q) ** 3; view = q === 1 ? to : [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e] })
      const r = $('#plot').getBoundingClientRect(); if (year && (r.top < 0 || r.top > innerHeight * .5)) scrollTo({ top: scrollY + r.top - 90, behavior: calm ? 'auto' : 'smooth' })
    }
    const most = Math.max(...D.years.flatMap((y) => [y[1], y[2]])), least = Math.min(...D.years.flatMap((y) => [y[1], y[2]])), all = most - least
    D.years.forEach(([y, s, spy]) => {
      const bar = (v, c) => { const i = el('i', { className: c }); i.style.height = `${Math.abs(v) / all * 100}%`; i.style[v < 0 ? 'top' : 'bottom'] = `${(v < 0 ? most : -least) / all * 100}%`; i.style.transformOrigin = v < 0 ? '50% 0' : '50% 100%'; return i }
      const b = el('button', { type: 'button', ariaLabel: `${y}: the rule ${pc(s)}, SPY ${pc(spy)}. Show ${y} in the chart.`, onclick: () => show(y) }, el('span', { className: 'cols' }, bar(s, 'k1'), bar(spy, 'k2')), el('b', { textContent: pc(s, 0) }), el('small', { textContent: pc(spy, 0) }), el('em', { textContent: y })); b.dataset.y = y; b.setAttribute('aria-pressed', false); bars.push(b); $('#years').append(b)
    })
    // the rest is built a moment later, in its own turn
    setTimeout(() => {
    const big = D.best[0][3], line = ([sym, a, z, v]) => { const i = el('i', { className: v < 0 ? 'bad' : 'k1' }); i.style.width = `${Math.max(.8, Math.abs(v) / big * 100)}%`; return el('p', {}, el('b', { textContent: sym }), el('span', {}, i), el('strong', { textContent: pc(v, 0) }), el('small', { textContent: `${day(a, { month: 'short', year: 'numeric' })} to ${day(z, { month: 'short', year: 'numeric' })}` })) }
    $('#deals').append(el('h4', { textContent: 'Five best trades' }), ...D.best.map(line), el('h4', { textContent: 'Five worst trades' }), ...D.worst.map(line))
    $('#sides').append(...D.rows.map(([name, ...v]) => { const h = el('th', { textContent: name, scope: 'row' }); return el('tr', {}, h, ...v.map((q) => el('td', { textContent: pc(q) }))) }))
    }, 60)
    const move = (e) => { if (!geo) return; const r = curve.getBoundingClientRect(); at = Math.round(Math.min(view[1], Math.max(view[0], view[0] + (e.clientX - r.left) / geo.W * (view[1] - view[0])))); draw() }
    curve.onpointermove = curve.onpointerdown = move; curve.onpointerleave = () => { at = null; draw() }; curve.onblur = curve.onpointerleave
    curve.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1, PageUp: 21, PageDown: -21 }[e.key]; const to = e.key === 'Home' ? view[0] : e.key === 'End' ? view[1] : d && (at ?? view[1]) + d * (e.shiftKey ? 21 : 1); if (to === undefined) return; e.preventDefault(); at = Math.min(view[1], Math.max(view[0], to)); draw() }
    const redo = () => { draw(); requestAnimationFrame(under) }
    new ResizeObserver(redo).observe(curve); new ResizeObserver(under).observe(falls); document.fonts?.ready.then(redo)
    if (calm) veil.className = 'off'; else { const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { see.disconnect(); veil.className = 'off' } }, { threshold: .35 }); see.observe(curve) }
  }
  const load = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; load.disconnect(); fetch('media/leaders.json?v=20261224').then((r) => { if (!r.ok) throw Error(); return r.json() }).then(start).catch(() => { hint.textContent = 'The chart couldn\'t load. Check your internet connection and refresh the page.' }) }, { rootMargin: '1400px' })
  load.observe(proof)
}
const film = $('.screen video'), play = $('.play')
// The film that opens the site. It starts without sound, because browsers don't allow sound before a click.
const root = document.documentElement, intro = $('#intro'), opener = $('#opener'), replay = $('#replay'), tall = matchMedia('(max-aspect-ratio: 3/4)').matches
const liked = (v) => { try { if (v === undefined) return localStorage.getItem('film') !== 'off'; v ? localStorage.removeItem('film') : localStorage.setItem('film', 'off') } catch { return true } }
const label = () => { replay.textContent = `Film when the site opens: ${liked() ? 'on' : 'off'}` }
label(); replay.onclick = () => { liked(!liked()); label() }
// Each film comes in three sizes: 4K at 120 frames, 1080p at 60, and a light one. The screen, this computer and the measured internet speed choose the first; if it stutters, the next smaller one carries on from the same second. "Play in 4K" loads the whole film first and keeps it on this computer, so it works on any connection.
const BIG = 'https://github.com/getalphanow/getalphanow.github.io/releases/download/films-8/'      // too large for the site itself
const PARTS = { things: 21, film: 25 }, SHELF = 'alpha-films-8', part = (name, i) => `media/4k/${name}-${String(i).padStart(2, '0')}.bin`
const saver = () => { const c = navigator.connection; return !!c && (c.saveData || /2g/.test(c.effectiveType)) }
const fast = (async () => {
  if (tall || innerWidth * devicePixelRatio <= 1920 || saver()) return false
  try { const r = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.14M.08"', width: 3840, height: 2160, bitrate: 12e6, framerate: 120 } }); return r.supported && r.smooth && r.powerEfficient } catch { return false }
})()
let speed; const megabits = () => speed ||= (async () => {      // how fast this connection really is, measured for a second at most
  const off = new AbortController(), t = setTimeout(() => off.abort(), 1100); let got = 0, from = 0, last = 0
  try { const r = (await fetch(part('things', 0), { cache: 'no-store', signal: off.signal })).body.getReader(); for (;;) { const { done, value } = await r.read(); if (done) break; last = performance.now(); if (from) got += value.length; else from = last } } catch { /* time is up */ }
  clearTimeout(t); return last > from ? got * 8 / 1000 / (last - from) : 0
})()
const film4k = (list) => URL.createObjectURL(new Blob(list, { type: 'video/mp4' }))
const kept = async (name) => {
  try { const c = await caches.open(SHELF), all = await Promise.all(Array.from({ length: PARTS[name] || 0 }, async (_, i) => (await c.match(part(name, i)))?.blob())); return all.length && all.every(Boolean) ? film4k(all) : null } catch { return null }
}
const fetch4k = async (name, tell) => {
  const n = PARTS[name], list = Array(n); let next = 0, done = 0, shelf = null
  try { for (const k of await caches.keys()) if (k.startsWith('alpha-films-') && k !== SHELF) await caches.delete(k); shelf = await caches.open(SHELF) } catch { /* private window: it still plays, it just isn't kept */ }
  const one = async () => {
    while (next < n) {
      const i = next++, u = part(name, i); let b = await (await shelf?.match(u))?.blob()
      for (let go = 0; !b; go++) try { const r = await fetch(u); if (!r.ok) throw Error(); b = await r.blob(); await shelf?.put(u, new Response(b)).catch(() => {}) } catch (e) { b = null; if (go > 2) throw e; await new Promise((r) => setTimeout(r, 800)) }
      list[i] = b; tell(Math.floor(++done / n * 100))
    }
  }
  await Promise.all([one(), one(), one()]); return film4k(list)
}
const show = async (v, name, blocked = () => {}, over = () => {}, ready = null) => {
  v.quit?.(); let quit = false, watch = 0; const stop = () => clearInterval(watch); v.quit = () => { quit = true; stop() }
  const sharp = await fast, own = ready || (sharp && await kept(name)), rate = own ? 0 : saver() ? 1 : await megabits()
  if (quit) return
  const list = [...(own ? [['4k', own]] : []), ...(sharp && rate >= 18 ? [['4k', `${BIG}${name}-4k.mp4`]] : []), ...(rate >= 7 || own ? [['1080', `media/${name}-1080.mp4`]] : []), ['light', `media/${name}.mp4`]]
  let since = 0, seen = 0, lost = 0, moved = 0, rough = 0, spare = 0      // a 60 Hz screen can only show half of 120 frames, and that isn't a stutter
  let n = 0, t0 = 0; const count = (t) => { t0 ||= t; if (n++ < 40) requestAnimationFrame(count); else spare = Math.max(0, 1 - 40000 / (t - t0) / 114) }; requestAnimationFrame(count)
  const start = (at) => {
    const [size, src] = list.shift(); v.dataset.size = size; v.src = src; since = performance.now(); seen = lost = moved = rough = 0
    if (at) v.currentTime = at
    v.play().catch((e) => { if (e.name === 'NotAllowedError') blocked() }); v.onsize?.(size)
  }
  const lower = () => { if (list.length) start(v.currentTime); else { stop(); over() } }
  watch = setInterval(() => {
    if (!v.getAttribute('src') || v.ended) return stop()
    if (document.hidden || v.paused || v.seeking) { since = performance.now(); return }
    const q = v.getVideoPlaybackQuality?.(), now = performance.now()
    if (v.currentTime !== moved) { moved = v.currentTime; since = now }
    if (!list.length) return
    if (now - since > 2200) return lower()
    if (q && q.totalVideoFrames - seen > 150) { const bad = (q.droppedVideoFrames - lost) / (q.totalVideoFrames - seen); seen = q.totalVideoFrames; lost = q.droppedVideoFrames; rough = bad > .2 + (v.dataset.size === '4k' ? spare : 0) ? rough + 1 : 0; if (rough > 1 && v.currentTime > 3) lower() }
  }, 250)
  v.onerror = () => { if (v.getAttribute('src')) lower() }
  start(0)
}
// The 4K button: only where the screen and the computer can really show it.
const sharpen = async (button, v, name, before, blocked, over) => {
  const idle = `Play in 4K (${PARTS[name] * 3} MB)`; let busy = false
  if (!(await fast)) return
  const face = (size) => { if (!busy) { button.hidden = size === '4k'; button.textContent = idle } }
  v.onsize = face; face(v.dataset.size)
  button.onclick = async () => {
    if (busy) return
    busy = true; before(); button.textContent = 'Loading 4K, 0%'
    try {
      const url = await fetch4k(name, (p) => { button.textContent = `Loading 4K, ${p}%` }); busy = false
      if (!v.isConnected || v.closest('.gone')) return
      v.loop = false; show(v, name, blocked, over, url)
    } catch { busy = false; v.loop = false; button.textContent = '4K didn\'t load. Try again' }
  }
}
let arrive; const inside = new Promise((r) => { arrive = r })
const others = [...document.body.children].filter((e) => e !== intro && e.tagName !== 'SCRIPT')
const leave = () => {
  if (intro.classList.contains('gone')) return
  if ($('#never').checked) { liked(false); label() }
  intro.classList.add('gone'); root.classList.remove('opening'); others.forEach((e) => { e.inert = false }); opener.muted = true
  measure(); ask(); arrive(); setTimeout(() => { opener.pause(); opener.removeAttribute('src'); opener.load(); intro.hidden = true }, 1000)
}
if (root.classList.contains('opening')) {
  intro.hidden = false; others.forEach((e) => { e.inert = true })
  show(opener, `things${tall ? '-phone' : ''}`, () => { $('#sound').textContent = 'Play the film' }, () => leave())
  sharpen($('#sharp'), opener, 'things', () => { opener.loop = true }, () => { $('#sound').textContent = 'Play the film' }, () => leave())
  $('#enter').focus({ preventScroll: true })
  opener.onended = leave; $('#enter').onclick = leave
  const line = () => { if (intro.hidden) return; $('#line').style.transform = `scaleX(${opener.duration ? opener.currentTime / opener.duration : 0})`; requestAnimationFrame(line) }
  line()
  $('#sound').onclick = () => { if (opener.paused) { opener.muted = false; opener.play() } else { opener.muted = !opener.muted; if (!opener.muted && opener.currentTime < 4) opener.currentTime = 0 } $('#sound').textContent = opener.muted ? 'Turn on sound' : 'Turn off sound' }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') leave() })
} else arrive()
const roll = () => { play.hidden = true; film.controls = true }
play.onclick = () => { roll(); show(film, 'film'); film.focus() }
sharpen($('#sharpfilm'), film, 'film', () => {}, () => { play.hidden = false }, () => {}); film.addEventListener('play', roll)

const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''), bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const mb = (n) => `${Math.max(1, Math.round(n / 1048576))} MB`, clean = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '')
const card = $('#card'), say = (t) => { $('#say').textContent = t }
const facts = fetch('access.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw Error(); return r.json() })
const OS = { windows: 'Windows', mac: 'Mac' }, touch = navigator.maxTouchPoints > 1      // an iPad calls itself a Mac
const here = /Windows/.test(navigator.userAgent) ? 'windows' : /Macintosh/.test(navigator.userAgent) && !touch ? 'mac' : ''
let open = null, busy = false, os = here || 'windows', known = null
const steps = (k) => {
  os = k
  document.querySelectorAll('[data-os]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.os === k)); document.querySelectorAll('[data-for]').forEach((l) => { l.hidden = l.dataset.for !== k })
  const a = known && known.apps[k]; $('#size').textContent = 'Type your code, then press Download.' + (a ? ` Version ${a.version} for ${OS[k]} is ${mb(a.size)}.` : '')
}
document.querySelectorAll('[data-os]').forEach((b) => { b.onclick = () => steps(b.dataset.os) }); steps(os)
facts.then((a) => { known = a; steps(os); $('#hash').textContent = Object.entries(a.apps).map(([k, x]) => `ALPHA ${x.version} for ${OS[k]}, SHA-256: ${x.sha256}`).join(' · ') }).catch(() => {})
// Which download the button gives. With a code for both, the small link under it gives the other one.
const choose = (k) => {
  const a = known.apps[k], other = Object.keys(open.keys).find((x) => x !== k)
  open.now = { ...a, key: bytes(open.keys[k]) }; steps(k); $('#first').hidden = k !== 'mac'
  $('#down').textContent = `Download ALPHA ${a.version} for ${OS[k]} (${mb(a.size)})`
  $('#swap').hidden = !other; $('#swap').textContent = other ? `Get the ${OS[other]} version instead` : ''; $('#swap').onclick = () => choose(other)
  say(k === here ? '' : `This is the ${OS[k]} version. ${here && !other ? `Your code doesn't open the ${OS[here]} one, so ask for a ${OS[here]} code if you need it.` : `Open this page on a ${OS[k]} computer to install it.`}`)
}

async function unlock(typed) {
  const code = clean(typed)
  for (const i of document.querySelectorAll('[name=code]')) i.value = typed
  card.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
  if (!code) { say('Type your code first.'); $('#code2').focus({ preventScroll: true }); return }
  if (busy) return
  busy = true; say('Checking your code…')
  try {
    const a = await facts
    if (!crypto.subtle) throw Error('old')
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits'])
    const d = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(a.salt), iterations: a.rounds }, base, 384)
    const lock = a.locks[hex(d.slice(32))]
    if (!lock) { say('That code doesn\'t open anything. Check it, or ask for a new one.'); return }
    const box = bytes(lock), key = await crypto.subtle.importKey('raw', d.slice(0, 32), 'AES-GCM', false, ['decrypt'])
    const it = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.slice(0, 12) }, key, box.slice(12))))
    const n = new Date(), today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
    if (it.until && it.until < today) { say('That code has run out. Ask for a new one.'); return }
    known = a; open = { keys: it.keys }
    card.classList.remove('unlocked'); void card.offsetWidth; card.classList.add('unlocked')
    setTimeout(() => {
      $('#kind').textContent = it.name ? `Invitation for ${it.name}` : 'Private invitation'
      $('#hello').textContent = it.name ? `You're in, ${it.name}.` : 'You\'re in.'
      $('#note').textContent = it.message || 'ALPHA is unlocked and ready to download.'
      $('#ask').hidden = true; $('#in').hidden = false; choose(it.keys[here] ? here : Object.keys(it.keys)[0])
      $('#down').focus({ preventScroll: true })
    }, calm ? 0 : 500)
  } catch (e) {
    say(e.message === 'old' ? 'This browser can\'t open codes. Try an up-to-date Edge or Chrome.' : 'The page couldn\'t check your code. Check your internet connection, refresh the page and try again.')
  } finally { busy = false }
}
document.querySelectorAll('[data-code]').forEach((f) => { f.onsubmit = (e) => { e.preventDefault(); unlock(f.elements.code.value.trim()) } })

$('#down').onclick = async () => {
  const b = $('#down'), bar = $('#bar'), a = open.now, parts = []; let got = 0
  b.disabled = $('#swap').disabled = true; bar.hidden = false; say('Starting the download…')
  const step = () => { bar.firstChild.style.width = `${Math.min(100, got / a.size * 100)}%`; say(`${mb(Math.min(got, a.size))} of ${mb(a.size)}. Keep this page open.`) }
  try {
    const key = await crypto.subtle.importKey('raw', a.key, 'AES-GCM', false, ['decrypt'])
    for (let i = 0; i < a.pieces; i++) {
      const at = got
      for (let turn = 0; ; turn++) {
        try {
          const box = []
          for (let j = 0; j < a.parts[i]; j++) {
          const r = await fetch(`pieces/${a.folder}/${String(i).padStart(2, '0')}-${j}.bin`); if (!r.ok) throw Error()
          for (const s = r.body.getReader(); ;) { const { done, value } = await s.read(); if (done) break; box.push(value); got += value.length; step() }
          }
          const iv = new Uint8Array(12); new DataView(iv.buffer).setUint32(8, i)
          parts.push(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, await new Blob(box).arrayBuffer())])); break
        } catch (e) { got = at; if (turn === 2) throw e; await new Promise((r) => setTimeout(r, 1200)) }
      }
    }
    const file = new Blob(parts, { type: 'application/octet-stream' }); if (file.size !== a.size) throw Error()
    const l = document.createElement('a'); l.href = URL.createObjectURL(file); l.download = a.file; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 60000)
    bar.firstChild.style.width = '100%'; say(`Done. Open ${a.file} from your downloads.${$('#first').hidden ? '' : ' Then follow the steps below.'}`); b.textContent = 'Download again'
  } catch { say('The download stopped. Check your internet connection and try again.'); bar.hidden = true }
  b.disabled = $('#swap').disabled = false
}
if (location.hash === '#mac-help') $('#mac-help').open = true
const invited = new URLSearchParams(location.hash.slice(1)).get('code')
if (invited) { history.replaceState(null, '', location.pathname); inside.then(() => setTimeout(() => unlock(invited), calm ? 0 : 900)) }
}
