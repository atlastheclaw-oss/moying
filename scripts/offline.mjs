// 生成可独立复制的离线版，不把大体积的内嵌图片提交到仓库。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = path => readFileSync(path, 'utf8')
const mime = { jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml' }

function embed(path) {
  const type = mime[path.split('.').at(-1)]
  if (!type) throw new Error('未识别的图片格式 ' + path)
  return 'data:' + type + ';base64,' + readFileSync(path).toString('base64')
}

// 内嵌的脚本不支持 defer，按照原来的依赖顺序放到 body 的末尾。
const scripts = []
const html = read('index.html')
  .replace(/<script defer src="([^"]+)"><\/script>/g, (_, path) => {
    scripts.push('<script>\n' + read(path).replace(/<\/script/gi, '<\\/script') + '\n</script>')
    return ''
  })
  .replace('<link rel="stylesheet" href="css/style.css">', () => '<style>' + read('css/style.css') + '</style>')
  .replace(/<noscript>.*?<\/noscript>/, '<noscript>请在浏览器中启用 JavaScript 阅读。</noscript>')
  .replace('</body>', () => scripts.join('\n') + '\n</body>')
  .replace(/assets\/[\w./-]+\.(?:webp|jpg|svg)/g, embed)

mkdirSync('dist', { recursive: true })
writeFileSync('dist/墨影重叠.html', html)
console.log('离线版已保存到 dist/墨影重叠.html')
