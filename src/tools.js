const v = require('vscode')
const path = require('node:path')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { env, formats } = require('./config')
const { prepare } = require('./core')
function installTools({ register, getOptions, targetFor, output, run }) {
  require('./html-options').installHtml(v, register, run, getOptions, targetFor)
  register('settings', () =>
    v.commands.executeCommand('workbench.action.openSettings', '@ext:local-retex.retex-workshop'),
  )
  register('terminal', async () => {
    const target = targetFor()
    const options = getOptions(target)
    const input = await v.window.showInputBox({
      title: 'retex · 自定义命令行',
      prompt:
        '输入 JSON 参数数组并回车直接执行。此命令不追加编译参数，可覆盖文件。运行目录为 ' + target.cwd,
      value: JSON.stringify(options.terminalArgs),
      validateInput(value) {
        try {
          const args = JSON.parse(value)
          if (Array.isArray(args) && args.every((a) => typeof a === 'string' && !a.includes('\0')))
            return
        } catch {}
        return '请使用字符串数组，例如 ["packages","list"]'
      },
    })
    if (!input) return
    return tool(JSON.parse(input), target)
  })
  register('inspect', () => {
    const t = targetFor(),
      o = getOptions(t)
    const { args, executable } = prepare(t, o, { watch: o.watchOnBuild && o.engine === 'auto' })
    const info = {
      root: t.root,
      mode: o.engine,
      executable,
      args,
      pdf: t.pdf,
      log: t.log,
      formatter: o['format.executable'],
      environmentKeys: Object.keys(o.environment),
    }
    output.appendLine(JSON.stringify(info, null, 2))
    output.show(true)
    return info
  })
  register('exportDefault', () => run(undefined, { format: getOptions(targetFor())['export.format'] }))
  register('export', async (format) => {
    if (!formats.includes(format))
      format = await v.window.showQuickPick(formats, {
        placeHolder: '通过 retex 导出，保留当前 PDF 预览',
      })
    if (format) return run(undefined, { format })
  })
  for (const task of ['check', 'profile']) register(task, () => run(undefined, { task }))
  async function tool(args, t, formatter = false) {
    const o = getOptions(t)
    const exe = formatter ? o['format.executable'] : o.executable
    return v.window.withProgress(
      {
        location: v.ProgressLocation.Notification,
        title: 'ReTeX · ' + args.join(' '),
        cancellable: true,
      },
      async (_, token) => {
        const controller = new AbortController()
        const listener = token.onCancellationRequested(() => controller.abort())
        output.show(true)
        output.appendLine([exe, ...args].join(' '))
        try {
          const { stdout, stderr } = await promisify(execFile)(exe, args, {
            cwd: t.cwd,
            env: formatter ? env() : env(o),
            signal: controller.signal,
            timeout: o.timeoutMs,
            maxBuffer: 16 * 1024 * 1024,
          })
          output.appendLine(stdout + stderr)
          return stdout
        } catch (e) {
          if (controller.signal.aborted) return
          output.appendLine(e.stdout || '')
          throw e
        } finally {
          listener.dispose()
        }
      },
    )
  }
  register('explain', async () => {
    const editor = v.window.activeTextEditor
    if (!editor) return
    const r = editor.document.getWordRangeAtPosition(editor.selection.active, /\\[A-Za-z@_:]+/)
    const name = r
      ? editor.document.getText(r)
      : await v.window.showInputBox({ prompt: '输入命令名，例如 \\section' })
    if (name) return tool(['explain', '\\' + name.replace(/^\\/, '')], targetFor())
  })
  register('tools', async () => {
    const entries = {
      'retex 版本与 TeX Live 路径': ['--version'],
      'retex 参数帮助': ['--help'],
      'latexindent 版本与配置路径': ['-vv'],
      预热编译格式: ['prepare'],
      已下载宏包: ['packages', 'list'],
      查询文件所属宏包: ['packages', 'which'],
      支持的导出格式: ['--list-formats'],
      '检查 PDF/X-4': ['check', '--pdfx=x-4'],
      '检查 PDF/X-1a': ['check', '--pdfx=x-1a'],
    }
    const item = await v.window.showQuickPick(Object.keys(entries), {
      placeHolder: '选择工具，结果显示在 ReTeX Workshop 输出面板',
    })
    if (!item) return
    let t
    try {
      t = targetFor()
    } catch (e) {
      if (entries[item][0] === 'check') throw e
      const cwd = v.workspace.workspaceFolders?.[0]?.uri.fsPath
      if (!cwd) throw Error('请先打开工作区')
      t = { cwd, root: path.join(cwd, 'main.tex') }
    }
    const args = entries[item]
    if (args[1] === 'which') {
      const value = await v.window.showInputBox({ prompt: '输入文件名，例如 tikz.sty' })
      if (!value) return
      if (!/^[a-z0-9][a-z0-9._-]*$/i.test(value)) throw Error('请输入有效文件名或宏包名')
      args.push(value)
    }
    if (args[0] === 'check') args.push(t.pdf)
    return tool(args, t, item.startsWith('latexindent'))
  })
}
module.exports = { installTools }
