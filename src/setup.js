'use strict'
const v = require('vscode')
const path = require('node:path')
const { env } = require('./config')
const { nativeEnv, isNative } = require('./native')
const { probe } = require('./runtime')

function setup(register, getOptions, output) {
  const options = () => {
    const uri = v.window.activeTextEditor?.document.uri
    const folder = (uri && v.workspace.getWorkspaceFolder(uri)) || v.workspace.workspaceFolders?.[0]
    return getOptions({
      root: path.join(folder?.uri.fsPath || require('node:os').homedir(), 'main.tex'),
    })
  }
  const run = (id) => v.commands.executeCommand('retex.' + id)
  const select = '选择已有文件',
    guide = '查看安装说明',
    inspect = '检测环境'
  function notify(message, actions) {
    v.window.showWarningMessage(message, ...actions).then((a) => {
      if (a) run({ [guide]: 'installGuide', [select]: 'selectExecutable', [inspect]: 'doctor' }[a])
    })
  }
  register('doctor', async () => {
    const o = options(),
      base = env()
    const native = nativeEnv({}, o, base)
    const checks = await Promise.all([
      probe('retex', o.executable, base),
      probe('latexmk', o['native.latexmkPath'], native),
      ...['pdflatex', 'xelatex', 'lualatex', 'kpsewhich'].map((x) => probe(x, x, native)),
      probe('synctex', o.synctexExecutable || 'synctex', base),
      probe('latexindent', o['format.executable'], base),
    ])
    const rt = checks[0]
    rt.source = o.executable === 'retex' ? 'PATH' : '自定义'
    output.appendLine('\n当前模式 · ' + o.engine + '   ReTeX 来源 · ' + rt.source)
    for (const c of checks) {
      output.appendLine((c.ok ? '✓ ' : '✗ ') + c.tool + ' · ' + (c.version || c.error) + '\n  ' + c.path)
      if (c.texlive) output.appendLine('  ' + c.texlive)
    }
    output.show(true)
    if (!rt.ok) notify('ReTeX 不可用 · ' + rt.error, [guide, select])
    else if (checks.some((c) => !c.ok))
      output.appendLine(
        '缺少的工具只影响对应功能。原生模式需要 latexmk 和所选引擎，格式化需要 latexindent。',
      )
    return checks
  })
  register('selectExecutable', async () => {
    const choice = await v.window.showQuickPick(['浏览并验证可执行文件…', '恢复自动查找'], {
      placeHolder: '设置用户级 retex.executable',
    })
    if (!choice) return
    let file
    if (choice.startsWith('浏览')) {
      const files = await v.window.showOpenDialog({
        canSelectMany: false,
        canSelectFiles: true,
        canSelectFolders: false,
        openLabel: '运行 --version 验证并使用',
      })
      if (!files?.length) return
      file = files[0].fsPath
      const check = await probe('retex', file, env())
      if (!check.ok) throw Error('无法使用此文件 · ' + check.error)
    }
    await v.workspace.getConfiguration('retex').update('executable', file, v.ConfigurationTarget.Global)
    return run('doctor')
  })
  register('installGuide', async () => {
    const manual = 'ReTeX 官方安装说明'
    const texlive = 'TeX Live 安装说明'
    const settings = '配置工具路径'
    const choice = await v.window.showInformationMessage(
      '手动配置 LaTeX 编译环境',
      {
        modal: true,
        detail: [
          'ReTeX 模式 · 从官方发行页选择对应系统与架构的版本，自行解压，将 retex 所在目录加入 PATH，或指定 retex.executable。运行 retex --version 验证。',
          '原生模式 · 自行安装含 latexmk 和所选引擎的 TeX Live，macOS 可使用 MacTeX。运行 latexmk -v 验证。',
          '配置完成后请运行“ReTeX: 检测编译环境”。插件仅调用已有工具。',
        ].join('\n\n'),
      },
      manual,
      texlive,
      settings,
    )
    if (choice === settings) return run('settings')
    if (choice === manual || choice === texlive)
      return v.env.openExternal(
        v.Uri.parse(
          choice === manual
            ? 'https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#section.2'
            : 'https://tug.org/texlive/',
        ),
      )
  })
  async function startup() {
    if (!v.workspace.workspaceFolders?.length) return
    const o = options()
    const native = isNative(o.engine)
    const check = native
      ? await probe('latexmk', o['native.latexmkPath'], env())
      : await probe('retex', o.executable, env())
    if (!check.ok)
      notify(
        check.tool + ' 不可用 · ' + check.error,
        native ? [guide, inspect] : [guide, select, inspect],
      )
  }
  startup().catch((e) => output.appendLine(e.message))
}
module.exports = { setup }
