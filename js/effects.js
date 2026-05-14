// 视觉特效模块：粒子效果 + 水墨晕染

let canvas, ctx
let particles = []
let animFrame = null
let currentMood = 'default'

// 粒子类
class Particle {
  constructor(w, h) {
    this.reset(w, h)
  }
  reset(w, h) {
    this.x = Math.random() * w
    this.y = Math.random() * h
    this.size = Math.random() * 3 + 0.5
    this.speedX = (Math.random() - 0.5) * 0.5
    this.speedY = (Math.random() - 0.5) * 0.3 - 0.2
    this.opacity = Math.random() * 0.5 + 0.1
    this.life = Math.random() * 200 + 100
    this.maxLife = this.life
  }
  update(w, h) {
    this.x += this.speedX
    this.y += this.speedY
    this.life--
    this.opacity = (this.life / this.maxLife) * 0.5
    if (this.life <= 0 || this.x < 0 || this.x > w || this.y < 0 || this.y > h) {
      this.reset(w, h)
    }
  }
  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fillStyle = this.getColor()
    ctx.globalAlpha = this.opacity
    ctx.fill()
    ctx.globalAlpha = 1
  }
  getColor() {
    const moodColors = {
      oppressive: '#4a9eff',
      eerie: '#8b5cf6',
      horror: '#dc2626',
      shock: '#e8a850',
      suspense: '#4a9eff',
      epic: '#cd7f32',
      cosmic: '#8b5cf6',
      warm: '#e8a850',
      hopeful: '#22d3ee',
      default: '#4a9eff',
    }
    return moodColors[currentMood] || moodColors.default
  }
}

// 初始化粒子系统
export function initParticles(canvasEl) {
  canvas = canvasEl
  ctx = canvas.getContext('2d')
  resize()
  window.addEventListener('resize', resize)
}

function resize() {
  if (!canvas) return
  const parent = canvas.parentElement
  canvas.width = parent.clientWidth
  canvas.height = parent.clientHeight
  // 重新生成粒子
  particles = []
  const count = Math.min(60, Math.floor(canvas.width * canvas.height / 15000))
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(canvas.width, canvas.height))
  }
}

// 动画循环
function animate() {
  if (!ctx || !canvas) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  particles.forEach(p => {
    p.update(canvas.width, canvas.height)
    p.draw(ctx)
  })
  animFrame = requestAnimationFrame(animate)
}

// 启动粒子
export function startParticles() {
  if (animFrame) cancelAnimationFrame(animFrame)
  animate()
}

// 停止粒子
export function stopParticles() {
  if (animFrame) {
    cancelAnimationFrame(animFrame)
    animFrame = null
  }
}

// 设置心情（改变粒子颜色）
export function setMood(mood) {
  currentMood = mood
}

// 水墨过渡效果
export function inkTransition(element, duration = 400) {
  return new Promise(resolve => {
    element.classList.add('active')
    setTimeout(() => {
      element.classList.remove('active')
      resolve()
    }, duration)
  })
}

// 文字逐字显示
export function typewriter(element, text, speed = 30) {
  return new Promise(resolve => {
    element.textContent = ''
    element.classList.add('visible')
    let i = 0
    const interval = setInterval(() => {
      if (i < text.length) {
        element.textContent += text[i]
        i++
      } else {
        clearInterval(interval)
        resolve()
      }
    }, speed)
  })
}

// 清理
export function cleanup() {
  stopParticles()
  window.removeEventListener('resize', resize)
}
