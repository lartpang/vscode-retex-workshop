'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { programCandidates, requireProgram, probe } = require('../src/runtime')
const { env } = require('../src/config')
const { layout, prepare } = require('../src/core')
const { redact } = require('../src/safety')

test('Windows tool lookup accepts executable names and fully qualified paths', () => {
  const search = ';;.;bin;C:tools;\\local;C:\\TeX Live\\bin;D:\\Tools'
  const find = (name) => programCandidates(name, search, path.win32)
  assert.deepEqual(find('latexmk'), ['C:\\TeX Live\\bin\\latexmk.exe', 'D:\\Tools\\latexmk.exe'])
  assert.deepEqual(find('latexmk.exe'), find('latexmk'))
  assert.deepEqual(find('D:\\Tools\\latexmk.exe'), ['D:\\Tools\\latexmk.exe'])
  for (const name of ['.\\retex', 'C:retex', '\\retex', 'retex.cmd', 'retex.bat'])
    assert.deepEqual(find(name), [])
  assert.deepEqual(programCandidates('retex', '.::/opt/bin', path.posix), ['/opt/bin/retex'])
})

test('Resolve and run a native executable without a shell', async () => {
  const dir = path.dirname(process.execPath)
  const childEnv = env({ environment: { PATH: ['.', '', dir].join(path.delimiter) } })
  assert.equal(childEnv.PATH, dir)
  const name = path.parse(process.execPath).name
  assert.equal(requireProgram(name, childEnv), process.execPath)
  const result = await probe('node', name, childEnv)
  assert.equal(result.version, process.version)
})

test('Prepare build paths and redact native, JSON and slash-separated paths', (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'retex platform '))
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }))
  const root = path.join(folder, 'paper.tex')
  fs.writeFileSync(root, '\\documentclass{article}')
  const opts = { engine: 'native-pdflatex', workspaceFolder: folder }
  const target = layout(root, opts)
  assert(prepare(target, opts).args.includes('-outdir=build/retex/paper/work-native-pdflatex'))
  assert.throws(() => layout(root, { outputDirectory: '../other' }))
  for (const value of [root, JSON.stringify(root), root.replaceAll('\\', '/')])
    assert.match(redact(value, folder), /\$\{workspaceFolder\}/)
  if (process.platform === 'win32') {
    assert.throws(() => layout(root, { outputDirectory: 'D:build' }))
    assert.throws(() => layout(root, { jobName: 'paper:stream' }))
  }
})
