// 音效管理模块
// 使用 Web Audio API 生成合成音效（无需外部音频文件）

let audioCtx = null
let isMuted = false

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioCtx
}

// 播放合成音效
function playTone(freq, duration, type = 'sine', volume = 0.15) {
  if (isMuted) return
  try {
    const ctx = getCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  } catch {}
}

// 翻页音效
export function playPageTurn() {
  if (isMuted) return
  try {
    const ctx = getCtx()
    // 白噪声模拟翻页声
    const bufferSize = ctx.sampleRate * 0.15
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.3
    }
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 2000
    filter.Q.value = 0.5
    source.connect(filter)
    filter.connect(ctx.destination)
    source.start()
  } catch {}
}

// 氛围音效（根据场景 mood）
export function playAmbient(mood) {
  if (isMuted) return
  const moods = {
    oppressive: () => playTone(55, 2, 'sine', 0.08),
    eerie: () => { playTone(220, 1.5, 'sine', 0.05); playTone(330, 1.5, 'sine', 0.03) },
    horror: () => playTone(40, 3, 'sawtooth', 0.04),
    shock: () => { playTone(80, 0.5, 'square', 0.1); setTimeout(() => playTone(60, 1, 'sine', 0.06), 200) },
    suspense: () => playTone(110, 2, 'sine', 0.06),
    epic: () => { playTone(110, 2, 'sine', 0.06); playTone(165, 2, 'sine', 0.04); playTone(220, 2, 'sine', 0.03) },
    decisive: () => playTone(440, 0.3, 'square', 0.08),
    cosmic: () => { playTone(60, 4, 'sine', 0.05); playTone(90, 4, 'sine', 0.03) },
    warm: () => { playTone(262, 1, 'sine', 0.06); setTimeout(() => playTone(330, 1, 'sine', 0.05), 300) },
    hopeful: () => { playTone(330, 1.5, 'sine', 0.05); playTone(440, 1.5, 'sine', 0.04) },
  }
  const fn = moods[mood]
  if (fn) fn()
}

// 点击音效
export function playClick() {
  playTone(800, 0.08, 'sine', 0.1)
}

// 警告音效
export function playWarning() {
  playTone(440, 0.2, 'square', 0.1)
  setTimeout(() => playTone(440, 0.2, 'square', 0.1), 300)
}

// 切换静音
export function toggleMute() {
  isMuted = !isMuted
  return isMuted
}

export function getMuted() {
  return isMuted
}

// 初始化音频上下文（需要用户交互触发）
export function initAudio() {
  try {
    getCtx()
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
  } catch {}
}
