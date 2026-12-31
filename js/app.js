// 内容来自构建时校验和转义的 js/book.js。网页可从 file:// 或子目录直接打开。
const $ = id => document.getElementById(id)
const { pages } = book
const story = $('story')
const toc = $('toc')
const gallery = $('gallery')
const seek = $('seek')
const number = n => String(n).padStart(2, '0')
const embers = setupEmbers($('particle-canvas'))
const stages = pages.filter((p, i) => p.stage !== pages[i - 1]?.stage)
const fontSizes = [18, 20, 22, 16]
const bookmarkKey = 'moying.read.v1'
let scene = 0
let reading = false
let digest = false
let artIndex = 0
let size = 0
let bookmark = { index: 0, offset: 0 }
let savedScroll

// 浏览器禁用存储时，仍然可以在本次打开期间续读。
try {
  const data = JSON.parse(localStorage.getItem(bookmarkKey))
  if (data && Number.isInteger(data.index) && pages[data.index] && data.offset >= 0 && data.offset < 1) {
    bookmark = data
    if (fontSizes[data.size]) size = data.size
  }
} catch {}

function makeButton(html, handler) {
  const button = document.createElement('button')
  button.innerHTML = html
  button.addEventListener('click', handler)
  return button
}

function buildMenu() {
  const list = $('toc-content')
  const intro = document.createElement('details')
  intro.innerHTML = '<summary>故事简介</summary>' + book.intro
  list.append(intro)
  let group
  for (const [i, p] of pages.entries()) {
    if (stages.includes(p)) {
      const n = number(stages.indexOf(p) + 1)
      const label = '<span>' + n + '</span>' + p.stage
      $('chapters').append(makeButton(label, () => openReader(i)))
      group = document.createElement('div')
      group.innerHTML = '<h3>' + label + '</h3>'
      list.append(group)
    }
    const link = makeButton('<span>' + number(p.id) + '</span>' + p.title, () => {
      toc.close()
      openReader(i, reading && digest)
    })
    link.dataset.index = i
    group.append(link)
  }
}

function showToc() {
  playClick()
  const index = reading ? scene : bookmark.index
  toc.querySelector('[aria-current]')?.removeAttribute('aria-current')
  const focus = toc.querySelector('[data-index="' + index + '"]')
  focus.setAttribute('aria-current', 'true')
  toc.showModal()
  focus.focus({ preventScroll: true })
  if (index === 0) $('toc-content').scrollTop = 0
  else focus.scrollIntoView({ block: 'center' })
}

function buildText() {
  for (const [i, p] of pages.entries()) {
    const section = document.createElement('section')
    const plate = makeButton('', () => showArt(i))
    const img = new Image(1024, 576)
    img.loading = 'lazy'
    img.decoding = 'async'
    img.alt = p.alt
    img.src = p.image
    plate.append(img)
    plate.className = 'inline-art'
    plate.setAttribute('aria-haspopup', 'dialog')
    section.append(plate)
    const text = document.createElement('div')
    text.className = 'copy'
    text.innerHTML = '<h2><span>' + number(p.id) + '</span>' + p.title + '</h2>' +
      '<div class="prose">' + p.full + '</div><div class="digest">' + p.digest + '</div>'
    if (i === pages.length - 1) {
      const end = makeButton('回到封面', goHome)
      end.className = 'end'
      text.append(end)
    }
    section.append(text)
    story.append(section)
  }
}

function updateCover() {
  $('start').querySelector('span').textContent = bookmark.index || bookmark.offset ? '继续阅读' : '开始阅读'
  const active = pages[bookmark.index].stage
  Array.from($('chapters').children).forEach((btn, i) => {
    if (stages[i].stage === active) btn.setAttribute('aria-current', 'true')
    else btn.removeAttribute('aria-current')
  })
}

function goHome() {
  if (reading) {
    remember()
    history.replaceState(null, '', location.pathname + location.search)
  }
  reading = false
  $('reader').hidden = true
  $('cover').hidden = false
  document.body.classList.remove('reading', 'compact')
  document.title = '墨影重叠 · 互动插图小说'
  updateCover()
  embers(true)
}

function openReader(index, compact = false, offset = 0) {
  if (!story.childElementCount) buildText()
  reading = true
  digest = compact
  embers(false)
  $('cover').hidden = true
  $('reader').hidden = false
  document.body.classList.add('reading')
  document.body.classList.toggle('compact', compact)
  $('mode').querySelector('use').setAttribute('href', compact ? '#book' : '#panels')
  $('mode').querySelector('span').textContent = compact ? '全文' : '分镜'
  $('mode').title = compact ? '切换到全文' : '切换到分镜速读'
  jump(index, offset)
  story.focus({ preventScroll: true })
}

function setScene(index) {
  const page = pages[index]
  if (story.children[scene]) story.children[scene].classList.remove('current')
  scene = index
  story.children[index].classList.add('current')
  $('stage-name').textContent = page.stage
  $('plate-number').textContent = $('scene-counter').textContent = number(page.id)
  $('plate-title').textContent = page.title
  const picture = $('scene-image')
  if (picture.getAttribute('src') !== page.image) {
    picture.alt = page.alt
    picture.src = page.image
    $('art').style.setProperty('--image', 'url("' + picture.src + '")')
  }
  seek.value = page.id
  seek.style.setProperty('--pct', (100 * index / (pages.length - 1)) + '%')
  seek.setAttribute('aria-valuetext', '第' + page.id + '幕 ' + page.title)
  $('btn-prev').disabled = index === 0
  $('btn-next').disabled = index === pages.length - 1
  document.title = page.title + ' · ' + page.stage + ' — 墨影重叠'
  const hash = '#' + (digest ? 'comic' : 'read') + '/' + number(page.id)
  if (location.hash !== hash) history.replaceState(null, '', hash)
}

function jump(index, offset = 0) {
  if (!pages[index]) return
  setScene(index)
  const s = story.children[index]
  story.scrollTop = digest ? 0 : s.offsetTop + offset * s.offsetHeight
  remember()
}

function turn(direction) {
  const next = scene + direction
  if (!pages[next]) return
  playPageTurn()
  jump(next)
  playAmbient(pages[next].mood)
}

function remember() {
  if (!reading) return
  const s = story.children[scene]
  const offset = digest ? (bookmark.index === scene ? bookmark.offset : 0)
    : Math.max(0, (story.scrollTop - s.offsetTop) / s.offsetHeight)
  bookmark = { index: scene, offset, size }
  clearTimeout(savedScroll)
  savedScroll = setTimeout(save, 150)
}
function save() {
  try { localStorage.setItem(bookmarkKey, JSON.stringify(bookmark)) } catch {}
}

// 桌面滚动正文时跟随阅读位置切图，手机上相同的图片直接嵌在段落之间。
function syncScroll() {
  if (!reading || digest) return
  const point = story.scrollTop + Math.min(90, story.clientHeight * 0.18)
  let index = scene
  while (index > 0 && story.children[index].offsetTop > point) index--
  while (index + 1 < pages.length && story.children[index + 1].offsetTop <= point) index++
  if (index !== scene) setScene(index)
  remember()
}

function showArt(index) {
  if (!pages[index]) return
  artIndex = index
  const p = pages[index]
  $('large-image').src = p.image
  $('large-image').alt = p.alt
  $('art-title').textContent = number(p.id) + '　' + p.title
  $('art-prev').disabled = !index
  $('art-next').disabled = index === pages.length - 1
  if (!gallery.open) gallery.showModal()
}

function navigate() {
  const match = location.hash.match(/^#(read|comic)\/(\d{1,2})$/)
  const i = match ? Number(match[2]) - 1 : -1
  if (pages[i]) openReader(i, match[1] === 'comic', i === bookmark.index ? bookmark.offset : 0)
  else goHome()
}

function toggleSize() {
  size = (size + 1) % fontSizes.length
  story.style.setProperty('--text-size', fontSizes[size] + 'px')
  jump(scene, scene === bookmark.index ? bookmark.offset : 0)
}

function setSound() {
  const muted = toggleMute()
  if (!muted) { initAudio(); playClick() }
  const btn = $('btn-audio')
  btn.setAttribute('aria-pressed', String(!muted))
  btn.title = muted ? '开启音效' : '关闭音效'
  btn.setAttribute('aria-label', btn.title)
  btn.querySelector('use').setAttribute('href', muted ? '#muted' : '#sound')
}

function setupControls() {
  $('start').onclick = () => openReader(bookmark.index, false, bookmark.offset)
  $('digest').onclick = () => openReader(bookmark.index, true)
  $('btn-home').onclick = goHome
  $('btn-toc').onclick = showToc
  $('btn-prev').onclick = () => turn(-1)
  $('btn-next').onclick = () => turn(1)
  $('btn-audio').onclick = setSound
  $('mode').onclick = () => openReader(scene, !digest, bookmark.offset)
  $('font-size').onclick = toggleSize
  $('open-art').onclick = () => showArt(scene)
  $('art-prev').onclick = () => showArt(artIndex - 1)
  $('art-next').onclick = () => showArt(artIndex + 1)
  for (const d of [gallery, toc]) {
    d.querySelector('[data-close]').onclick = () => d.close()
    d.addEventListener('click', e => { if (e.target === d) d.close() })
  }
  seek.max = pages.length
  $('scene-total').textContent = pages.length
  seek.oninput = () => jump(Number(seek.value) - 1)
  story.style.setProperty('--text-size', fontSizes[size] + 'px')
  story.onscroll = syncScroll
  if (!document.fullscreenEnabled) $('fullscreen').hidden = true
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { $('fullscreen').hidden = true }
  }
  document.onfullscreenchange = () => {
    const full = !!document.fullscreenElement
    const btn = $('fullscreen')
    btn.title = full ? '退出全屏' : '全屏'
    btn.setAttribute('aria-label', btn.title)
    btn.querySelector('use').setAttribute('href', full ? '#narrow' : '#wide')
  }
}

function setupNavigation() {
  window.addEventListener('pagehide', save)
  window.addEventListener('hashchange', navigate)
  let width = innerWidth
  window.addEventListener('resize', () => {
    if (reading && !digest && width !== innerWidth) jump(bookmark.index, bookmark.offset)
    width = innerWidth
  })
  document.addEventListener('keydown', e => {
    if (toc.open || !reading || e.altKey || e.ctrlKey || e.metaKey || e.target === seek) return
    const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (gallery.open) {
      if (step) showArt(artIndex + step)
      return
    }
    if (e.key === 'Escape') goHome()
    if (step) { e.preventDefault(); turn(step) }
    if (digest && e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); turn(1) }
  })
  $('art').addEventListener('wheel', e => {
    if (e.ctrlKey) return
    const scale = e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? story.clientHeight : 1
    story.scrollTop += e.deltaY * scale
  }, { passive: true })
  for (const target of [$('reader'), gallery]) {
    let start
    target.addEventListener('touchstart', e => {
      start = e.touches.length === 1 && !e.target.closest('input') ? e.touches[0] : null
    }, { passive: true })
    target.addEventListener('touchend', e => {
      if (!start || e.touches.length) return
      const dx = start.clientX - e.changedTouches[0].clientX
      const dy = start.clientY - e.changedTouches[0].clientY
      if (Math.abs(dx) < Math.max(55, Math.abs(dy) * 1.6)) return
      if (gallery.open) showArt(artIndex + Math.sign(dx))
      else turn(Math.sign(dx))
    })
  }
}

buildMenu()
setupControls()
setupNavigation()
navigate()
