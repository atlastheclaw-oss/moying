// 《墨影重叠》互动网页漫画 — 主逻辑
import { scenes, stages } from './scenes.js'
import { initParticles, startParticles, setMood, inkTransition, typewriter, cleanup } from './effects.js'
import { playPageTurn, playAmbient, playClick, initAudio, toggleMute, getMuted } from './audio.js'

// ===== 状态 =====
let currentScene = 0
let isTransitioning = false

// ===== DOM =====
const $ = id => document.getElementById(id)
const loader = $('loader')
const app = $('app')
const stageName = $('stage-name')
const sceneCounter = $('scene-counter')
const progressFill = $('progress-fill')
const progressMarkers = $('progress-markers')
const sceneImage = $('scene-image')
const particleCanvas = $('particle-canvas')
const inkTransitionEl = $('ink-transition')
const narrationText = $('narration-text')
const narrationPanel = $('narration-panel')
const dialogueArea = $('dialogue-area')
const sceneTitleOverlay = $('scene-title-overlay')
const sceneTitleText = $('scene-title-text')
const btnPrev = $('btn-prev')
const btnNext = $('btn-next')
const btnHome = $('btn-home')
const btnToc = $('btn-toc')
const btnTocClose = $('btn-toc-close')
const tocPanel = $('toc-panel')
const tocContent = $('toc-content')
const chapterDots = $('chapter-dots')
const btnAudio = $('btn-audio')
const audioIconOn = $('audio-icon-on')
const audioIconOff = $('audio-icon-off')

// ===== 初始化 =====
function init() {
  // 生成进度条标记（每章分界）
  stages.forEach(s => {
    const marker = document.createElement('div')
    marker.className = 'progress-marker'
    marker.style.position = 'absolute'
    marker.style.left = `${(s.range[0] / scenes.length) * 100}%`
    progressMarkers.appendChild(marker)
  })

  // 生成章节点
  stages.forEach((s, i) => {
    const dot = document.createElement('div')
    dot.className = 'chapter-dot'
    dot.title = s.name
    dot.addEventListener('click', () => goToScene(s.range[0]))
    chapterDots.appendChild(dot)
  })

  // 生成目录
  buildTOC()

  // 事件绑定
  btnPrev.addEventListener('click', prevScene)
  btnNext.addEventListener('click', nextScene)
  btnHome.addEventListener('click', () => goToScene(0))
  btnToc.addEventListener('click', () => tocPanel.classList.remove('hidden'))
  btnTocClose.addEventListener('click', () => tocPanel.classList.add('hidden'))
  btnAudio.addEventListener('click', handleAudioToggle)

  // 键盘导航
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prevScene()
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); nextScene() }
    if (e.key === 'Escape') tocPanel.classList.add('hidden')
  })

  // 触摸滑动
  let touchStartX = 0
  document.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX })
  document.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextScene()
      else prevScene()
    }
  })

  // 初始化粒子
  initParticles(particleCanvas)
  startParticles()

  // 加载首个场景
  loadScene(0)

  // 隐藏加载画面
  setTimeout(() => {
    loader.classList.add('fade-out')
    app.classList.remove('hidden')
    setTimeout(() => loader.style.display = 'none', 800)
  }, 1200)
}

// ===== 目录 =====
function buildTOC() {
  tocContent.innerHTML = ''
  stages.forEach(stage => {
    const div = document.createElement('div')
    div.className = 'toc-stage'
    div.innerHTML = `<div class="toc-stage-name">${stage.name} · ${stage.nameEn}</div>`
    for (let i = stage.range[0]; i <= stage.range[1]; i++) {
      const s = scenes[i]
      const item = document.createElement('div')
      item.className = 'toc-item'
      item.innerHTML = `
        <span class="toc-item-num">${s.id}</span>
        <span class="toc-item-title">${s.title}</span>
      `
      item.addEventListener('click', () => {
        goToScene(i)
        tocPanel.classList.add('hidden')
      })
      div.appendChild(item)
    }
    tocContent.appendChild(div)
  })
}

// ===== 场景加载 =====
async function loadScene(index) {
  if (index < 0 || index >= scenes.length || isTransitioning) return
  isTransitioning = true

  const scene = scenes[index]
  currentScene = index

  // 更新阶段名称
  const stage = stages.find(s => index >= s.range[0] && index <= s.range[1])
  if (stage) stageName.textContent = stage.name

  // 更新计数器
  sceneCounter.textContent = `${index + 1} / ${scenes.length}`

  // 更新进度条
  progressFill.style.width = `${((index + 1) / scenes.length) * 100}%`

  // 更新章节点
  const dots = chapterDots.querySelectorAll('.chapter-dot')
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', index >= stages[i].range[0] && index <= stages[i].range[1])
  })

  // 更新按钮状态
  btnPrev.disabled = index === 0
  btnNext.disabled = index === scenes.length - 1

  // 水墨过渡
  await inkTransition(inkTransitionEl, 300)

  // 更新图片
  sceneImage.classList.add('loading')
  sceneImage.src = scene.image
  sceneImage.alt = scene.title
  sceneImage.onload = () => sceneImage.classList.remove('loading')
  sceneImage.onerror = () => {
    // 图片加载失败时显示占位背景
    sceneImage.style.background = getPlaceholderGradient(scene.mood)
    sceneImage.classList.remove('loading')
  }

  // 更新心情/粒子
  setMood(scene.mood)

  // 播放氛围音
  playAmbient(scene.mood)

  // 显示场景标题
  sceneTitleText.textContent = scene.title
  sceneTitleOverlay.classList.remove('visible')
  setTimeout(() => sceneTitleOverlay.classList.add('visible'), 100)

  // 叙事文字（逐字显示）
  narrationText.classList.remove('visible')
  if (scene.narration) {
    narrationText.textContent = ''
    setTimeout(async () => {
      await typewriter(narrationText, scene.narration, 25)
    }, 400)
  }

  // 对话气泡
  dialogueArea.innerHTML = ''
  if (scene.dialogue) {
    const dialogues = Array.isArray(scene.dialogue) ? scene.dialogue : [scene.dialogue]
    dialogues.forEach((d, i) => {
      setTimeout(() => {
        const bubble = document.createElement('div')
        bubble.className = `dialogue-bubble ${i % 2 === 1 ? 'right' : ''}`
        bubble.innerHTML = `
          <div class="dialogue-speaker">${d.speaker}</div>
          <div class="dialogue-text">${d.text}</div>
        `
        dialogueArea.appendChild(bubble)
      }, 600 + i * 400)
    })
  }

  isTransitioning = false
}

// ===== 导航 =====
function prevScene() {
  if (currentScene > 0) {
    playPageTurn()
    loadScene(currentScene - 1)
  }
}

function nextScene() {
  if (currentScene < scenes.length - 1) {
    playPageTurn()
    loadScene(currentScene + 1)
  }
}

function goToScene(index) {
  playClick()
  loadScene(index)
}

// ===== 音频 =====
function handleAudioToggle() {
  initAudio()
  const muted = toggleMute()
  audioIconOn.classList.toggle('hidden', muted)
  audioIconOff.classList.toggle('hidden', !muted)
}

// ===== 占位渐变 =====
function getPlaceholderGradient(mood) {
  const gradients = {
    oppressive: 'linear-gradient(135deg, #0a0a1a, #1a1a3e, #0a0a1a)',
    eerie: 'linear-gradient(135deg, #0a0a1a, #2a1a3e, #0a0a1a)',
    horror: 'linear-gradient(135deg, #1a0a0a, #2a0a0a, #1a0a0a)',
    shock: 'linear-gradient(135deg, #1a1a0a, #2a2a1a, #1a1a0a)',
    suspense: 'linear-gradient(135deg, #0a0a1a, #1a1a2e, #0a0a1a)',
    epic: 'linear-gradient(135deg, #1a0a0a, #2a1a0a, #1a0a0a)',
    decisive: 'linear-gradient(135deg, #0a1a1a, #0a2a2a, #0a1a1a)',
    cosmic: 'linear-gradient(135deg, #0a0a2a, #1a0a3a, #0a0a2a)',
    warm: 'linear-gradient(135deg, #1a1a0a, #2a2a1a, #1a1a0a)',
    hopeful: 'linear-gradient(135deg, #0a1a1a, #0a2a1a, #0a1a1a)',
    default: 'linear-gradient(135deg, #0a0a0f, #1a1a2e, #0a0a0f)',
  }
  return gradients[mood] || gradients.default
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', init)

// 页面卸载清理
window.addEventListener('beforeunload', cleanup)
