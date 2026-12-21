'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { promisify } = require('node:util')
const { execFile } = require('node:child_process')
const exec = promisify(execFile)
function resolveProgram(program, env) {
  if (path.isAbsolute(program)) return program
  for (const dir of (env.PATH || '').split(path.delimiter)) {
    if (!path.isAbsolute(dir)) continue
    const file = path.join(dir, program)
    try {
      fs.accessSync(file, fs.constants.X_OK)
      if (fs.statSync(file).isFile()) return file
    } catch {}
  }
}
async function probe(tool, program, env) {
  const file = resolveProgram(program, env)
  const row = { tool, path: file || program, ok: false }
  if (!file) return { ...row, error: '在 PATH 中未找到' }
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
    if (!text) return { ...row, error: '无法识别版本信息' }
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
          ? '找不到可执行文件'
          : e.code === 'EACCES'
            ? '文件没有执行权限'
            : e.killed
              ? '检测超时'
              : e.message.slice(0, 200),
    }
  }
}
module.exports = { probe }
