'use strict'
const v = require('vscode')
const path = require('node:path')
const { inside, redact } = require('./safety')
const { properties } = require('./config')

function installControls(context, register, run) {
  const bar = v.window.createStatusBarItem('retex.engine', v.StatusBarAlignment.Left, 31)
  bar.name = 'ReTeX · 编译模式'
  bar.command = 'retex.cycleEngine'
  const modes = properties['retex.engine'].enum
  const labels = {
    auto: 'ReTeX · Auto',
    lualatex: 'ReTeX · LuaLaTeX',
    pdflatex: 'ReTeX · pdfLaTeX',
    'native-latexmk': '原生 · latexmk',
    'native-pdflatex': '原生 · pdfLaTeX',
    'native-xelatex': '原生 · XeLaTeX',
    'native-lualatex': '原生 · LuaLaTeX',
  }
  function next(cfg) {
    if (!cfg) throw Error('请先打开工作区内的 TeX 文件')
    const saved = cfg.get('engineCycle')
    const custom = Array.isArray(saved) ? [...new Set(saved.filter((x) => modes.includes(x)))] : []
    const cycle = custom.length > 1 ? custom : modes
    return cycle[(cycle.indexOf(cfg.get('engine')) + 1) % cycle.length]
  }
  function current() {
    const uri = v.window.activeTextEditor?.document.uri
    if (
      uri?.scheme === 'file' &&
      /\.(tex|ltx|bib|sty|cls)$/i.test(uri.fsPath) &&
      v.workspace.getWorkspaceFolder(uri)
    )
      return v.workspace.getConfiguration('retex', uri)
  }
  function refresh() {
    const cfg = current()
    if (!cfg) return bar.hide()
    const mode = cfg.get('engine')
    bar.text = '$(arrow-swap) ' + labels[mode]
    bar.tooltip =
      '当前文件夹使用 ' +
      labels[mode] +
      '，点击切换到 ' +
      labels[next(cfg)] +
      '。切换会停止当前编译和监听。'
    bar.show()
  }
  async function select(cfg, mode) {
    if (!cfg) throw Error('请先打开工作区内的 TeX 文件')
    if (!modes.includes(mode)) throw Error('未知编译模式 ' + mode)
    const scope =
      v.workspace.workspaceFolders.length > 1 || cfg.inspect('engine').workspaceFolderValue !== undefined
        ? v.ConfigurationTarget.WorkspaceFolder
        : v.ConfigurationTarget.Workspace
    await cfg.update('engine', mode, scope)
    refresh()
    return mode
  }
  register('cycleEngine', () => {
    const cfg = current()
    return select(cfg, next(cfg))
  })
  register('engine', async (id) => {
    const cfg =
      current() || v.workspace.getConfiguration('retex', v.workspace.workspaceFolders?.[0]?.uri)
    if (typeof id === 'string') return select(cfg, id)
    const m = await v.window.showQuickPick(
      modes.map((mode, i) => ({
        mode,
        label: labels[mode],
        description: mode === cfg.get('engine') ? '当前模式' : '',
        detail: properties['retex.engine'].enumDescriptions[i],
      })),
      { placeHolder: '选择 ReTeX 或原生 TeX Live 编译模式' },
    )
    if (m) return select(cfg, m.mode)
  })
  context.subscriptions.push(
    bar,
    v.window.onDidChangeActiveTextEditor(refresh),
    v.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('retex.engine') || e.affectsConfiguration('retex.engineCycle'))
        refresh()
    }),
    v.tasks.registerTaskProvider('retex', {
      provideTasks: () =>
        (v.workspace.workspaceFolders || []).map((folder) =>
          taskFor(folder, { type: 'retex', task: 'build' }, run),
        ),
      resolveTask(task) {
        if (task.definition.task !== 'build') return
        const folder = task.scope?.uri ? task.scope : v.workspace.workspaceFolders?.[0]
        if (folder) return taskFor(folder, task.definition, run)
      },
    }),
  )
  refresh()
  return bar
}

function taskFor(folder, def, run) {
  const execution = new v.CustomExecution(async () => {
    const write = new v.EventEmitter(),
      end = new v.EventEmitter()
    const control = new AbortController()
    return {
      onDidWrite: write.event,
      onDidClose: end.event,
      async open() {
        let code = 1
        try {
          const base = folder.uri.fsPath
          const uri = def.file
            ? v.Uri.file(path.resolve(base, def.file))
            : v.window.activeTextEditor?.document.uri
          if (!uri || !inside(base, uri.fsPath) || !/\.(tex|ltx|bib|sty|cls)$/i.test(uri.fsPath))
            throw Error('请打开该工作区文件夹内的 TeX 文件，或在任务中指定 file。')
          write.fire('ReTeX · ' + path.relative(base, uri.fsPath) + '\r\n')
          const r = await run(uri, { signal: control.signal })
          code = r?.ok ? 0 : r?.cancelled ? 130 : 1
          write.fire(redact(r?.pdf || r?.message || '编译已停止', base) + '\r\n')
        } catch (e) {
          write.fire(redact(e.message, folder.uri.fsPath) + '\r\n')
        } finally {
          end.fire(code)
          end.dispose()
          write.dispose()
        }
      },
      close() {
        control.abort()
      },
    }
  })
  const task = new v.Task(def, folder, '编译当前论文', 'ReTeX', execution, [])
  task.group = v.TaskGroup.Build
  task.presentationOptions = { reveal: v.TaskRevealKind.Silent, focus: false, clear: true }
  return task
}
module.exports = { installControls }
