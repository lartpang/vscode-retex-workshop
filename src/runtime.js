'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { promisify } = require('node:util')
const { execFile } = require('node:child_process')
const exec = promisify(execFile)
function absolute(file, paths) {
  // A drive-relative path or a lone leading slash still depends on the cwd.
  return paths === path.win32
    ? /^(?:[A-Za-z]:[\\/]|[\\/]{2}[^\\/]+[\\/][^\\/]+)/.test(file)
    : paths.isAbsolute(file)
}
function safePath(value, paths = path) {
  const dirs = (value || '').split(paths.delimiter).filter((dir) => absolute(dir, paths))
  // An empty PATH can itself mean "search the current directory".
  if (dirs.length) return dirs.join(paths.delimiter)
  if (paths === path.win32) return paths.join(process.env.SystemRoot || 'C:\\Windows', 'System32')
  return '/usr/bin:/bin'
}
function programCandidates(program, searchPath, paths = path) {
  if (!program) return []
  const full = absolute(program, paths)
  if (!full && paths.basename(program) !== program) return []
  if (paths === path.win32) {
    if (/\.(bat|cmd)$/i.test(program)) return []
    if (!paths.extname(program)) program += '.exe'
  }
  if (full) return [program]
  return safePath(searchPath, paths)
    .split(paths.delimiter)
    .map((dir) => paths.join(dir, program))
}
function resolveProgram(program, env) {
  for (const file of programCandidates(program, env.PATH)) {
    try {
      fs.accessSync(file, fs.constants.X_OK)
      // TeX selects its format by argv[0]. Keep the symlink name.
      if (fs.statSync(file).isFile()) return file
    } catch {}
  }
}
function requireProgram(program, env) {
  const file = resolveProgram(program, env)
  if (!file) throw Error('Use an executable name on PATH or an absolute executable path: ' + program)
  return file
}
async function probe(tool, program, env) {
  env = { ...env, PATH: safePath(env.PATH) }
  const file = resolveProgram(program, env)
  const row = { tool, path: file || program, ok: false }
  if (!file) return { ...row, error: 'Not found on PATH' }
  try {
    const args =
      tool === 'latexmk'
        ? ['-norc', '-v']
        : tool === 'latexindent'
          ? ['-v']
          : tool === 'synctex'
            ? ['help']
            : ['--version']
    const { stdout, stderr } = await exec(file, args, { env, timeout: 8000, maxBuffer: 512 * 1024 })
    const lines = (stdout + '\n' + stderr).trim().split(/\r?\n/)
    const text = lines
      .find((l) =>
        tool === 'retex'
          ? /^retex \d+\./i.test(l)
          : tool === 'synctex'
            ? /version \d/i.test(l)
            : l.trim(),
      )
      ?.trim()
    if (!text) return { ...row, error: 'Unrecognized version information' }
    return {
      ...row,
      ok: true,
      version: text,
      ...(tool === 'retex' ? { texlive: lines.find((l) => /^TeX Live /.test(l)) } : {}),
    }
  } catch (e) {
    return {
      ...row,
      error:
        e.code === 'ENOENT'
          ? 'Executable not found'
          : e.code === 'EACCES'
            ? 'The file is not executable'
            : e.killed
              ? 'Version check timed out'
              : e.message.slice(0, 200),
    }
  }
}
module.exports = { probe, safePath, requireProgram, programCandidates }
