// 封面上的少量铜屑。阅读时、页面在后台或开启了减少动画时暂停绘制。
function setupEmbers(canvas) {
  const ctx = canvas.getContext('2d')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let flecks = []
  let frame
  let visible = false

  function resize() {
    canvas.width = canvas.clientWidth
    canvas.height = canvas.clientHeight
    flecks = Array.from({ length: Math.min(54, Math.ceil(canvas.width / 25)) }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.35 + 0.35, speed: Math.random() * 0.14 + 0.04
    }))
  }

  function paint(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#ffce80'
    for (const f of flecks) {
      f.y = (f.y + canvas.height - f.speed) % canvas.height
      ctx.globalAlpha = 0.32 + 0.25 * Math.sin(time / 1600 + f.x)
      ctx.fillRect(f.x + Math.sin(time / 2300 + f.y) * 5, f.y, f.r, f.r)
    }
    frame = requestAnimationFrame(paint)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !motion.matches) {
      resize()
      frame = requestAnimationFrame(paint)
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }

  window.addEventListener('resize', refresh)
  document.addEventListener('visibilitychange', refresh)
  motion.addEventListener('change', refresh)
  return show => { visible = show; refresh() }
}
