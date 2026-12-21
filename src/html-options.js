'use strict'
const presets = {
  inline: { label: '单页 · 内嵌资源', args: ['--html-assets=inline', '--html-split=none'] },
  files: { label: '单页 · 外置资源', args: ['--html-assets=files', '--html-split=none'] },
  chapter: { label: '按章拆分 · 外置资源', args: ['--html-assets=files', '--html-split=chapter'] },
  section: { label: '按节拆分 · 外置资源', args: ['--html-assets=files', '--html-split=section'] },
}
function htmlOptions(options, args = options['export.htmlArgs'] || []) {
  if (!Array.isArray(args)) throw Error('请使用 JSON 字符串数组')
  const o = { ...options }
  for (const arg of args) {
    if (typeof arg !== 'string') throw Error('每项参数必须是字符串')
    const m = arg.match(/^--html-(assets|split|raster-above)=([a-zA-Z0-9]+)$/)
    if (m?.[1] === 'assets' && ['files', 'inline'].includes(m[2])) o['export.htmlAssets'] = m[2]
    else if (m?.[1] === 'split' && ['chapter', 'section', 'none'].includes(m[2]))
      o['export.htmlSplit'] = m[2]
    else if (m?.[1] === 'raster-above' && /^(none|\d+[kM]?)$/.test(m[2]))
      o['export.htmlRasterAbove'] = m[2]
    else throw Error('不支持的 HTML 参数 ' + arg + '。请检查 ReTeX 用户手册。')
  }
  return o
}
function installHtml(v, register, run, getOptions, targetFor) {
  register('htmlDocs', () =>
    v.env.openExternal(
      v.Uri.parse('https://severin-lemaignan.gitlab.io/retex/retex-manual-8.html#subsection.7.6'),
    ),
  )
  register('exportHtml', (uri) => run(uri, { format: 'html' }))
  register('htmlTemplate', async (id) => {
    const uri = id?.fsPath ? id : v.window.activeTextEditor?.document.uri
    const items = Object.entries(presets).map(([key, p]) => ({
      key,
      label: p.label,
      description: p.args.join(' '),
    }))
    items.push(
      { key: 'custom', label: '编辑本次参数…' },
      { key: 'settings', label: '编辑长期设置…' },
      { key: 'docs', label: '打开 ReTeX 手册 · HTML 和 Markdown' },
    )
    const key =
      typeof id === 'string'
        ? id
        : (
            await v.window.showQuickPick(items, {
              placeHolder: '本次导出使用以下 HTML 参数，不改动长期设置',
            })
          )?.key
    if (!key) return
    if (key === 'docs') return v.commands.executeCommand('retex.htmlDocs')
    if (key === 'settings')
      return v.commands.executeCommand('workbench.action.openSettings', '@id:retex.export.htmlArgs')
    let args = presets[key]?.args
    if (key === 'custom') {
      const saved = getOptions(targetFor(uri))['export.htmlArgs']
      const value = await v.window.showInputBox({
        title: 'HTML 导出参数',
        value: JSON.stringify(
          saved.length ? saved : [...presets.section.args, '--html-raster-above=500k'],
        ),
        validateInput(s) {
          try {
            htmlOptions({}, JSON.parse(s))
          } catch (e) {
            return e.message
          }
        },
      })
      if (!value) return
      args = JSON.parse(value)
    }
    if (!args) throw Error('未知 HTML 模板')
    return run(uri, { format: 'html', htmlArgs: args })
  })
}
module.exports = { htmlOptions, installHtml }
