// 将插图本和分镜合为不依赖网络或模块加载器的静态阅读数据。
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { scenes, stages } from '../js/scenes.js'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const manuscript = readFileSync('墨影重叠.md', 'utf8').replaceAll('\r\n', '\n')
const illustrations = [...manuscript.matchAll(/^!\[(.+?)\]\((assets\/(?:images|edition)\/.+?)\)$/gm)]
const cover = illustrations.shift()
assert.equal(cover?.[2], 'assets/edition/cover.webp')
assert.equal(illustrations.length, scenes.length)
assert.equal(new Set(illustrations.map(m => m[2])).size, 60)
for (const path of [cover[2], 'assets/edition/title.webp', ...illustrations.map(m => m[2])]) {
  assert.ok(statSync(path).size > 0, '缺少图片 ' + path)
}

function inline(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/"([^"]*)"/g, '“$1”').replace(/'([^']*)'/g, '‘$1’')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
}

// 每行对应一个自然段，章节题头由目录和场景标题呈现。
function paragraphs(block) {
  const parts = []
  let quoting = false
  for (const line of block.split('\n').map(s => s.trim())) {
    if (!line || line === '>' || line === '---' || line.startsWith('## ')) continue
    const quote = line.startsWith('> ')
    if (quote !== quoting) parts.push(quote ? '<blockquote>' : '</blockquote>')
    quoting = quote
    if (line.startsWith('### ')) {
      // 跨画面的分节用留白隔开，同一画面内保留明确的分节记号。
      if (parts.length) parts.push('<hr>')
    } else {
      parts.push('<p>' + inline(line.replace(/^> /, '')) + '</p>')
    }
  }
  if (quoting) parts.push('</blockquote>')
  if (parts.at(-1) === '<hr>') parts.pop()
  return parts.join('')
}

const intro = paragraphs(manuscript.slice(manuscript.indexOf('> '), manuscript.indexOf('---')))
const pages = scenes.map((scene, i) => {
  const match = illustrations[i]
  const stage = stages.find(s => i >= s.range[0] && i <= s.range[1])
  assert.equal(scene.id, i + 1)
  assert.equal(scene.stage, stage.id)
  assert.equal(match[2], scene.image, '原稿与分镜的图片路径不一致，场景 ' + scene.id)
  assert.equal(parseInt(scene.image.split('/').at(-1), 10), scene.id)
  if (i === stage.range[0]) {
    const prefix = manuscript.slice(illustrations[i - 1]?.index || 0, match.index)
    assert.ok(prefix.includes(stage.id === 'epilogue' ? '### 尾声' : '阶段：' + stage.name), '章节位置不符 ' + stage.name)
  }
  const full = paragraphs(manuscript.slice(match.index + match[0].length, illustrations[i + 1]?.index))
  assert.ok(full.includes('<p>'), '场景没有正文 ' + scene.id)
  const dialogue = [scene.dialogue].flat().filter(Boolean).map(d =>
    '<blockquote><cite>' + inline(d.speaker) + '</cite><p>' + inline(d.text) + '</p></blockquote>')
  return {
    id: scene.id, title: scene.title, image: scene.image, alt: match[1],
    stage: stage.name, mood: scene.mood, full, digest: paragraphs(scene.narration) + dialogue.join('')
  }
})
// 忽略 Markdown 标记、章节标题、版式空白和引号字形，核对简介、正文、后记。
const original = manuscript.slice(manuscript.indexOf('> ')).split('\n')
  .filter(line => !line.startsWith('#') && !line.startsWith('![') && line !== '---')
  .map(line => line.replace(/^> ?/, '').replaceAll('*', '')).join('')
const rendered = [intro, ...pages.map(p => p.full)].join('').replace(/<[^>]+>/g, '')
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
const plain = text => text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s/g, '')
assert.ok(plain(original) === plain(rendered), '简介、正文或后记与原稿不符')
const output = [
  '// 此文件由 npm run build 生成。请编辑《墨影重叠》原稿或 js/scenes.js。',
  'const book = {',
  '  intro: ' + JSON.stringify(intro) + ',',
  '  pages: [',
  ...pages.map(p => '    ' + JSON.stringify(p) + ','),
  '  ]',
  '}', ''
].join('\n')
const path = 'js/book.js'
if (process.argv.includes('--check')) {
  assert.ok(readFileSync(path, 'utf8') === output, '阅读数据已过期，请运行 npm run build')
} else {
  writeFileSync(path, output)
}
console.log('已核对 ' + stages.length + ' 个篇章、' + pages.length + ' 个场景的插图、全文与分镜。')
