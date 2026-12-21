'use strict'
const v = require('vscode')
const fs = require('node:fs')
const path = require('node:path')
const { inside, findRoot, layout, compile, sync } = require('./core')
const { isNative } = require('./native')
const { authorize } = require('./rc')
const { requireFile, requireOutput, redact } = require('./safety')
const { settings } = require('./config')
const { createPreview } = require('./preview')
const { installLanguage, location, publish } = require('./language')
const { installFormatting } = require('./format-provider')
const { project, compileProject } = require('./external')
const { htmlOptions } = require('./html-options')
const { installControls } = require('./controls')
const { installTools } = require('./tools')

function activate(context) {
  const channel = v.window.createOutputChannel('ReTeX Workshop')
  const output = {
    appendLine(value) {
      channel.appendLine(
        redact(
          value,
          v.workspace.workspaceFolders?.map((f) => f.uri.fsPath),
        ),
      )
    },
    show(preserve) {
      channel.show(preserve)
    },
    dispose() {
      channel.dispose()
    },
  }
  const bar = v.window.createStatusBarItem(v.StatusBarAlignment.Left, 30)
  const targets = new Map(),
    views = new Map(),
    timers = new Map(),
    roots = new Map(),
    saving = new Set()
  let active,
    watcher,
    last,
    queue = Promise.resolve(),
    disposed = false
  const flag = (key, state) => v.commands.executeCommand('setContext', 'retex.' + key, state)
  function status(text, tooltip) {
    bar.text = text
    bar.tooltip = tooltip
    bar.command = active || watcher ? 'retex.cancel' : 'retex.build'
    if (
      active ||
      watcher ||
      ['latex', 'tex', 'bibtex'].includes(v.window.activeTextEditor?.document.languageId)
    )
      bar.show()
    else bar.hide()
  }
  function idle() {
    status(watcher ? '$(eye) ReTeX · 监听中' : '$(play) ReTeX', watcher ? '停止监听' : '编译当前论文')
  }
  idle()
  function clearTimers() {
    for (const t of timers.values()) clearTimeout(t)
    timers.clear()
  }
  context.subscriptions.push(
    output,
    bar,
    {
      dispose() {
        disposed = true
        active?.abort()
        watcher?.control.abort()
        clearTimers()
        for (const view of views.values()) view.panel.dispose()
      },
    },
    v.window.onDidChangeActiveTextEditor(() => status(bar.text, bar.tooltip)),
  )
  function getOptions(target) {
    const uri = v.Uri.file(target.root)
    const folder = v.workspace.getWorkspaceFolder(uri)
    return settings(
      v.workspace.getConfiguration('retex', uri),
      target.root,
      folder?.uri.fsPath || path.dirname(target.root),
    )
  }
  function targetFor(uri) {
    if (!uri?.fsPath) uri = v.window.activeTextEditor?.document.uri
    if (!uri && last) uri = v.Uri.file(last.root)
    const folder = uri && v.workspace.getWorkspaceFolder(uri)
    if (!folder || uri.scheme !== 'file') throw Error('请在可信工作区内打开 LaTeX 文档')
    requireFile(folder.uri.fsPath, uri.fsPath)
    let root = roots.get(uri.fsPath)
    if (!root) {
      const fixed = v.workspace.getConfiguration('retex', uri).get('rootFile')
      root = fixed ? path.resolve(folder.uri.fsPath, fixed) : findRoot(uri.fsPath, folder.uri.fsPath)
      if (!inside(folder.uri.fsPath, root) || !fs.existsSync(root) || !/\.(tex|ltx)$/i.test(root))
        throw Error('主文档必须是工作区内存在的 TeX 文件')
      roots.set(uri.fsPath, root)
    }
    requireFile(folder.uri.fsPath, root)
    if (!targets.has(root)) {
      const o = getOptions({ root })
      const target = layout(root, o)
      target.collection = v.languages.createDiagnosticCollection('retex:' + root)
      context.subscriptions.push(target.collection)
      if (o.symbols)
        try {
          target.symbols = JSON.parse(
            fs.readFileSync(
              requireOutput(folder.uri.fsPath, path.join(target.dir, 'symbols.json')),
              'utf8',
            ),
          )
        } catch {}
      targets.set(root, target)
    }
    requireOutput(folder.uri.fsPath, targets.get(root).pdf)
    return targets.get(root)
  }
  installLanguage(context, (uri) => {
    try {
      return targetFor(uri)
    } catch {
      return undefined
    }
  })
  async function preview(target, at) {
    if (!fs.existsSync(target.pdf)) {
      const built = await enqueue(target, false)
      if (!built?.ok) return
    }
    let view = views.get(target.root)
    if (!view) {
      view = createPreview(context, target, output, () => views.delete(target.root))
      views.set(target.root, view)
    } else view.panel.reveal(view.panel.viewColumn, true)
    await view.update(at)
    return target.pdf
  }
  function fail(e) {
    output.appendLine(String(e))
    v.window.showErrorMessage('ReTeX · ' + e.message, '查看日志').then((a) => {
      if (a) output.show(true)
    })
  }
  async function stopWatch() {
    const current = watcher
    if (!current) return
    current.control.abort()
    await current.done
  }
  async function complete(t, o, b, manual, watch = false) {
    if (disposed) return
    const label = (watch ? '$(eye) ' : '') + 'ReTeX · '
    if (!b.exported && !b.profile) publish(t.collection, b, o)
    if (!b.ok) {
      status('$(error) ' + label + '编译失败', b.message)
      if (manual) fail(Error(b.message))
      return { ok: false, message: b.message }
    }
    const r = b.result
    const summary = [
      r.engine || o.engine,
      r.pages ? r.pages + ' 页' : '',
      r.seconds + ' s',
      r.passes + ' 轮',
      r.warnings + ' 条警告',
    ]
      .filter(Boolean)
      .join(' · ')
    output.appendLine('✓ ' + summary + '\n' + b.log)
    if (b.profile) {
      output.appendLine(
        b.profile.phases.map((p) => p.name + ' · ' + (p.us / 1000).toFixed(1) + ' ms').join('\n'),
      )
      output.show(true)
    }
    if (b.exported) {
      output.appendLine(b.exported)
      v.window.showInformationMessage('已导出 ' + b.exported, '显示文件').then((a) => {
        if (a) v.commands.executeCommand('revealFileInOS', v.Uri.file(b.exported))
      })
    }
    if (b.draft || b.exported || b.profile) {
      status(
        '$(check) ReTeX · ' + (b.exported ? '导出成功' : b.profile ? '分析完成' : '检查通过'),
        summary,
      )
      return {
        ...r,
        status: 'ok',
        ok: true,
        exported: b.exported,
        reader: b.reader,
        missing: b.missing,
        profile: b.profile,
      }
    }
    t.symbols = b.symbols
    t.lastResult = r
    t.buildCount = (t.buildCount || 0) + 1
    status(
      (watch ? '' : '$(check) ') + label + r.pages + ' 页 · ' + r.seconds + ' s',
      summary + (watch ? ' · 点击停止监听' : ''),
    )
    output.appendLine(t.pdf)
    if (manual && o.previewAfterBuild) await preview(t)
    else await views.get(t.root)?.update()
    return { ok: true, pdf: t.pdf, ...r }
  }
  function monitor(t, o, control, events) {
    let first = true,
      settled = false
    let resolve, reject
    const ready = new Promise((yes, no) => {
      resolve = yes
      reject = no
    })
    const current = { root: t.root, control }
    watcher = current
    flag('watching', true)
    current.done = compile(t, o, control.signal, events, {
      watch: true,
      onCycle: (b) => {
        const initial = first
        first = false
        complete(t, o, b, initial, true)
          .then((r) => {
            if (initial) {
              settled = true
              resolve(r)
            }
          })
          .catch((e) => {
            if (initial) reject(e)
            else fail(e)
          })
      },
    })
      .catch((e) => {
        if (control.signal.aborted) resolve({ ok: false, cancelled: true })
        else if (!settled) reject(e)
        else fail(e)
      })
      .finally(() => {
        if (watcher === current) {
          watcher = undefined
          flag('watching', false)
          if (!disposed && !active) idle()
        }
      })
    return ready
  }
  async function build(target, manual, mode = {}) {
    if (disposed) return
    if (mode.signal?.aborted) return { ok: false, cancelled: true }
    let o = getOptions(target)
    if (mode.format === 'html') o = htmlOptions(o, mode.htmlArgs)
    if (mode.format || mode.task === 'profile') {
      if (o.engine !== 'auto') output.appendLine('独立导出与性能分析使用 retex 自动模式。')
      o.engine = 'auto'
    }
    const watch =
      mode.watch ||
      (!mode.signal && !mode.task && !mode.format && manual && o.watchOnBuild && o.engine === 'auto')
    if (watch || (!mode.task && !mode.format && watcher?.root === target.root)) await stopWatch()
    if (disposed) return
    const title = v.workspace.asRelativePath(target.root)
    last = target
    const control = (active = new AbortController())
    const abort = () => control.abort()
    mode.signal?.addEventListener('abort', abort, { once: true })
    if (mode.signal?.aborted) abort()
    flag('busy', true)
    status('$(sync~spin) ReTeX · ' + title, '点击停止编译')
    output.appendLine('\n▶ ' + title)
    let lastProgress = 0
    function events(event) {
      if (disposed) return
      if (
        event.type === 'progress' &&
        Date.now() - lastProgress > 100 &&
        (!active || active === control)
      ) {
        lastProgress = Date.now()
        status(
          '$(sync~spin) ReTeX · 第 ' + event.pass + ' 轮 · ' + event.pages + ' 页',
          title + ' · 点击停止',
        )
      }
      if (event.type === 'log') output.appendLine(event.message)
      if (event.type === 'diagnostic' && (event.severity === 'error' || o.verbose))
        output.appendLine([event.file, event.line, event.message].join(': '))
      if (o.verbose && event.type === 'pass') output.appendLine(JSON.stringify(event))
    }
    try {
      const plan = project(
        mode.format || mode.task === 'profile' ? layout(target.root, o) : target,
        o,
        getOptions,
      )
      if (isNative(o.engine))
        await authorize(
          plan,
          context.workspaceState,
          manual,
          async (file) => {
            const once = '仅本次允许',
              always = '信任此版本',
              skip = '跳过配置'
            const answer = await v.window.showWarningMessage(
              '允许 latexmk 执行项目配置？',
              {
                modal: true,
                detail:
                  v.workspace.asRelativePath(file) +
                  '\n此文件可执行 Perl 代码，关闭 shell escape 也无法限制它。信任仅适用于当前工作区内的此文件版本。',
              },
              skip,
              once,
              always,
            )
            return answer === always
              ? 'always'
              : answer === once
                ? 'once'
                : answer === skip
                  ? 'skip'
                  : 'cancel'
          },
          (line) => output.appendLine(line),
        )
      control.signal.throwIfAborted()
      const cross = plan.order.length > 1
      target.externalFiles = cross ? plan.files : undefined
      if (watch && !cross) return await monitor(target, o, control, events)
      if (cross && watcher && plan.files.has(watcher.root)) await stopWatch()
      if (watch && cross) {
        output.appendLine('跨文档模式使用 VS Code 保存事件重建依赖，不启动单文档 --watch。')
        if (!o.autoBuild)
          v.window.showInformationMessage('本次执行交叉编译。如需保存后重建，请启用 retex.autoBuild。')
      }
      const b = cross
        ? await compileProject(plan, control.signal, events, mode)
        : await compile(target, o, control.signal, events, mode)
      if (cross && b.ok) {
        for (const n of plan.order) {
          if (n === plan.main || !n.built) continue
          const existing = targets.get(n.target.root)
          if (existing) {
            existing.symbols = n.built.symbols
            existing.lastResult = n.built.result
            publish(existing.collection, n.built, n.options)
            await views.get(existing.root)?.update()
          }
        }
      }
      return await complete(target, o, b, manual)
    } catch (e) {
      if (control.signal.aborted) {
        if (!disposed) idle()
        return { ok: false, cancelled: true }
      }
      status('$(error) ReTeX', e.message)
      if (e.code === 'ENOENT' && e.syscall?.startsWith('spawn'))
        throw Error('找不到 ' + e.path + '，请运行 ReTeX 的“检测编译环境”')
      throw e
    } finally {
      mode.signal?.removeEventListener('abort', abort)
      active = undefined
      if (!disposed) {
        bar.command = watcher ? 'retex.cancel' : 'retex.build'
        flag('busy', false)
      }
    }
  }
  function enqueue(target, manual, mode) {
    const regular = !mode
    if (regular || mode.watch || mode.signal) clearTimeout(timers.get(target.root))
    if (regular && target.pending) {
      target.pending.manual ||= manual
      return target.pending.job
    }
    const pending = { manual }
    if (regular) target.pending = pending
    const job = (pending.job = queue.then(() => {
      if (regular) target.pending = undefined
      if (pending.cancelled || disposed) return { cancelled: true, ok: false }
      return build(targetFor(v.Uri.file(target.root)), pending.manual, mode)
    }))
    queue = job.catch(() => {})
    return job
  }
  function register(id, fn) {
    context.subscriptions.push(
      v.commands.registerCommand('retex.' + id, async (...args) => {
        try {
          return await fn(...args)
        } catch (e) {
          fail(e)
          return { ok: false, message: e.message }
        }
      }),
    )
  }
  async function run(uri, mode) {
    const doc = v.window.activeTextEditor?.document
    if (
      doc?.isDirty &&
      (!uri || uri.fsPath === doc.uri.fsPath) &&
      /\.(tex|ltx|bib|sty|cls)$/i.test(doc.fileName)
    ) {
      saving.add(doc.fileName)
      try {
        if (!(await doc.save())) throw Error('未能保存当前文档')
      } finally {
        saving.delete(doc.fileName)
      }
    }
    return enqueue(targetFor(uri), true, mode)
  }
  require('./setup').setup(register, getOptions, output)
  const engineBar = installControls(context, register, run)
  installFormatting(context, register, output)
  installTools({ register, getOptions, targetFor, output, run })
  register('revokeTrust', async () => {
    active?.abort()
    await context.workspaceState.update('approvedRc', undefined)
    v.window.showInformationMessage('已撤销本工作区的 latexmkrc 授权。')
  })
  register('build', (uri) => run(uri))
  register('watch', (uri) => run(uri, { watch: true }))
  register('cancel', async () => {
    clearTimers()
    for (const t of targets.values()) if (t.pending) t.pending.cancelled = true
    active?.abort()
    await stopWatch()
  })
  register('preview', (uri) => preview(targetFor(uri)))
  register('log', () => output.show(true))
  register('reveal', async (uri) => {
    const target = targetFor(uri)
    if (!fs.existsSync(target.pdf) && !(await enqueue(target, false))?.ok) return
    return v.commands.executeCommand('revealFileInOS', v.Uri.file(target.pdf))
  })
  register('sync', async () => {
    const editor = v.window.activeTextEditor
    if (!editor) throw Error('请先在源码中选择一行')
    const target = targetFor(editor.document.uri)
    if (!fs.existsSync(target.pdf) && !(await enqueue(target, false))?.ok) return
    const at = await sync(target, {
      file: editor.document.fileName,
      line: editor.selection.active.line + 1,
    })
    await preview(target, at)
    return at
  })
  register('outline', async (uri) => {
    const target = targetFor(uri)
    if (!getOptions(target).symbols) throw Error('请在设置中启用 retex.symbols')
    if (!target.symbols?.places && !(await enqueue(target, false))?.ok) return
    const entries = target.symbols.places
      .filter((p) => p.kind === 'section')
      .map((p) => ({
        label: '  '.repeat(Math.max(0, p.level - 2)) + p.name,
        description: p.file,
        item: p,
      }))
    const picked = await v.window.showQuickPick(entries, { placeHolder: '跳转到章节' })
    if (!picked) return
    const loc = location(target, picked.item)
    if (loc) await v.window.showTextDocument(loc.uri, { selection: loc.range })
  })

  context.subscriptions.push(
    v.workspace.onDidChangeConfiguration((e) => {
      if (!e.affectsConfiguration('retex')) return
      const changed = Object.keys(require('./config').properties).some(
        (k) => !k.startsWith('retex.format.') && k !== 'retex.engineCycle' && e.affectsConfiguration(k),
      )
      if (!changed) return
      active?.abort()
      clearTimers()
      roots.clear()
      stopWatch().catch(fail)
      for (const [root, t] of targets) {
        let next
        try {
          next = layout(root, getOptions(t))
        } catch (e) {
          t.collection.dispose()
          views.get(root)?.panel.dispose()
          targets.delete(root)
          output.appendLine(e.message)
          continue
        }
        if (t.pdf !== next.pdf) {
          views.get(root)?.panel.dispose()
          t.symbols = undefined
        }
        if (t.work !== next.work || !getOptions(t).symbols) t.symbols = undefined
        if (
          e.affectsConfiguration('retex.externalDocuments') ||
          e.affectsConfiguration('retex.rootFile')
        )
          t.externalFiles = undefined
        Object.assign(t, next)
      }
    }),
    v.workspace.onDidCreateFiles(() => roots.clear()),
    v.workspace.onDidRenameFiles(() => roots.clear()),
    v.workspace.onDidDeleteFiles(() => roots.clear()),
    v.workspace.onDidSaveTextDocument((doc) => {
      if (!/\.(tex|ltx|bib|sty|cls)$/i.test(doc.fileName)) return
      roots.clear()
      const cfg = v.workspace.getConfiguration('retex', doc.uri)
      if (saving.has(doc.fileName) || !cfg.get('autoBuild')) return
      let list = [...targets.values()].filter((t) => t.externalFiles?.has(doc.fileName))
      // Keep only the outer consumers. A mutual pair needs one joint build.
      const selected = []
      for (const t of list) {
        if (selected.some((other) => other.externalFiles.has(t.root))) continue
        for (let i = selected.length - 1; i >= 0; i--)
          if (t.externalFiles.has(selected[i].root)) selected.splice(i, 1)
        selected.push(t)
      }
      list = selected
      if (/\.bib$/i.test(doc.fileName))
        list = [...targets.values()].filter((t) =>
          t.symbols?.bibliography?.some((b) => path.resolve(t.cwd, b.file) === doc.fileName),
        )
      if (!list.length) {
        try {
          list = [targetFor(doc.uri)]
        } catch {
          return
        }
      }
      for (const target of list) {
        if (watcher?.root === target.root) continue
        clearTimeout(timers.get(target.root))
        timers.set(
          target.root,
          setTimeout(() => {
            timers.delete(target.root)
            if (!disposed && watcher?.root !== target.root) enqueue(target, false).catch(fail)
          }, cfg.get('buildDelay')),
        )
      }
    }),
  )
  // Only restore an existing preview on startup, never run TeX merely by opening a folder.
  const initial = v.window.activeTextEditor?.document.uri
  if (initial && v.workspace.getConfiguration('retex', initial).get('restorePreview')) {
    try {
      const target = targetFor(initial)
      if (fs.existsSync(target.pdf)) preview(target).catch(fail)
    } catch {
      /* The active editor may be unrelated to a LaTeX project. */
    }
  }
  return { views, targets, engineBar, buildBar: bar }
}
module.exports = { activate }
