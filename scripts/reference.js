const fs = require('node:fs')
const manifest = require('../package.json')
const lines = [
  '# ReTeX Workshop ' + manifest.version + ' 设置参考',
  '',
  '运行 **ReTeX: 打开所有设置** 可直接编辑下列选项。用户级设置适用于本机，工作区级设置可在不同项目单独覆盖。下列默认值来自安装包的配置声明。',
  '',
]
const quote = (v) => String.fromCharCode(96) + v + String.fromCharCode(96)
for (const group of manifest.contributes.configuration) {
  lines.push(
    '## ' + group.title.replace('ReTeX · ', ''),
    '',
    '| 设置 | 默认值 | 适用范围 | 说明 |',
    '| --- | --- | --- | --- |',
  )
  for (const [key, o] of Object.entries(group.properties)) {
    let desc = o.markdownDescription || o.description
    if (o.enum) desc += ' 可选值为 ' + o.enum.map(quote).join('、') + '。'
    if (o.minimum !== undefined) desc += ' 最小值为 ' + o.minimum + '。'
    if (o.maximum !== undefined) desc += ' 最大值为 ' + o.maximum + '。'
    lines.push(
      '| ' +
        [
          quote(key),
          quote(JSON.stringify(o.default)),
          o.scope === 'machine' ? '用户' : '工作区或用户',
          desc,
        ].join(' | ') +
        ' |',
    )
  }
  lines.push('')
}
lines.push('## 命令面板', '', '| 命令 | 标识符 |', '| --- | --- |')
for (const c of manifest.contributes.commands)
  lines.push('| ' + c.title + ' | ' + quote(c.command) + ' |')
fs.writeFileSync('SETTINGS.md', lines.join('\n') + '\n')
