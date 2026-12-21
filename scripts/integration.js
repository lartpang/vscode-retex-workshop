const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const { spawnSync } = require('node:child_process')
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'retex-vscode-'))
const code = process.env.VSCODE_BIN || '/Applications/Visual Studio Code.app/Contents/MacOS/Code'
const user = path.join(profile, 'data', 'User')
fs.mkdirSync(user, { recursive: true })
fs.writeFileSync(
  path.join(user, 'settings.json'),
  JSON.stringify({
    'retex.executable': process.env.RETEX_BIN || undefined,
    'telemetry.telemetryLevel': 'off',
    'update.mode': 'none',
    'workbench.startupEditor': 'none',
    'extensions.autoUpdate': false,
    'workbench.tips.enabled': false,
    'window.restoreWindows': 'none',
  }),
)
const { env } = require('../src/config')
const { redact, requireOutput } = require('../src/safety')
const folder = require('./fixtures').fixtures(profile, process.argv.includes('--papers'))
const childEnv = {
  ...env(),
  RETEX_INTERACTIVE: process.argv.includes('--interactive') ? '1' : '',
  RETEX_CACHE: path.resolve('build/cache'),
}
const io = { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, env: childEnv }
function summary(proc) {
  const lines = (proc.stdout + '\n' + proc.stderr)
    .split('\n')
    .filter((l) => /PASS|AssertionError|Error:|Cannot|not found/.test(l))
  console.log(redact(lines.slice(-28).join('\n'), folder))
}
let dev = process.cwd()
if (process.argv.includes('--installed')) {
  const cli = path.resolve(path.dirname(code), '../Resources/app/bin/code')
  const installation = spawnSync(
    cli,
    [
      '--user-data-dir=' + path.join(profile, 'data'),
      '--extensions-dir=' + path.join(profile, 'extensions'),
      '--install-extension',
      path.resolve('retex-workshop-darwin-arm64.vsix'),
    ],
    io,
  )
  if (installation.status !== 0) summary(installation)
  if (installation.status !== 0) throw Error('VSIX installation failed')
  dev = path.join(profile, 'harness')
  fs.mkdirSync(dev)
  fs.writeFileSync(
    path.join(dev, 'package.json'),
    JSON.stringify({
      name: 'retex-harness',
      publisher: 'lartpang',
      version: '0.0.1',
      engines: { vscode: '^1.100.0' },
    }),
  )
}
// Keep workspace-level settings changes in this temporary profile.
const workspace = path.join(profile, 'paper.code-workspace')
fs.writeFileSync(workspace, JSON.stringify({ folders: [{ path: folder }] }))
const proc = spawnSync(
  code,
  [
    '--user-data-dir=' + path.join(profile, 'data'),
    '--extensions-dir=' + path.join(profile, 'extensions'),
    '--new-window',
    '--skip-welcome',
    '--skip-release-notes',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--extensionDevelopmentPath=' + dev,
    '--extensionTestsPath=' + path.resolve('test/vscode.js'),
    workspace,
  ],
  io,
)
let smoke
if (proc.status === 0 && !process.argv.includes('--interactive')) {
  const installed = path.join(profile, 'extensions')
  const location = process.argv.includes('--installed')
    ? path.join(
        installed,
        fs.readdirSync(installed).find((name) => name.startsWith('lartpang.retex-workshop-')),
      )
    : dev
  smoke = spawnSync(process.execPath, ['test/adapter.js', location, folder], {
    ...io,
    env: { ...childEnv, RETEX_BIN: process.env.RETEX_BIN },
  })
  if (smoke.status !== 0) summary(smoke)
}
const log = path.join(folder, 'build', 'vscode-validation.log')
if (fs.existsSync(log)) {
  const report = redact(fs.readFileSync(log, 'utf8').replaceAll(process.cwd(), '${project}'), folder)
  const dest = requireOutput(
    process.cwd(),
    path.resolve(
      'build',
      process.argv.includes('--papers') ? 'papers-validation.log' : 'vscode-validation.log',
    ),
  )
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, report, { mode: 0o600 })
  console.log(
    report
      .split('\n')
      .filter((l) => l.startsWith('PASS'))
      .join('\n'),
  )
}
if (proc.status !== 0) summary(proc)
process.exitCode = (proc.status ?? 1) || (smoke ? (smoke.status ?? 1) : 0)
fs.rmSync(profile, { recursive: true, force: true })
