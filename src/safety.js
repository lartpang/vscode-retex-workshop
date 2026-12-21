'use strict'
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')

function inside(dir, file) {
  const rel = path.relative(dir, file)
  return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep)
}
// Validate existing components before any read. Missing output components are
// permitted, but output paths must not contain links (including broken links).
function confined(folder, file, output = false) {
  if (!inside(folder, file)) return false
  try {
    const real = fs.realpathSync(folder)
    let current = folder
    for (const name of path.relative(folder, file).split(path.sep)) {
      current = path.join(current, name)
      const s = fs.lstatSync(current, { throwIfNoEntry: false })
      if (!s) return output
      if (s.isSymbolicLink() && (output || !inside(real, fs.realpathSync(current)))) return false
      if (output && s.isFile() && s.nlink > 1) return false
    }
    return inside(real, fs.realpathSync(file))
  } catch {
    return false
  }
}
function requireFile(folder, file) {
  if (!confined(folder, file) || !fs.statSync(file).isFile())
    throw Error('File missing or outside the workspace · ' + path.basename(file))
  return file
}
function requireOutput(folder, file) {
  if (!confined(folder, file, true))
    throw Error('Output path contains a link or is outside the workspace · ' + path.basename(file))
  return file
}
function checkTree(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) checkTree(p)
    else if (!entry.isFile() || fs.lstatSync(p).nlink !== 1)
      throw Error('Build directory contains a link or special file · ' + entry.name)
  }
}
function redact(text, folder) {
  let result = String(text)
  const paths = []
  for (const [p, label] of [
    ...[folder].flat().map((p) => [p, '${workspaceFolder}']),
    [os.homedir(), '${HOME}'],
    [os.tmpdir(), '${tmp}'],
  ]) {
    if (!p || p === path.parse(p).root) continue
    paths.push([path.resolve(p), label])
    try {
      paths.push([fs.realpathSync(p), label])
    } catch {}
  }
  for (const [p, label] of paths.sort((a, b) => b[0].length - a[0].length)) {
    result = result.replaceAll(p, label).replaceAll(encodeURI(p), label)
  }
  return result
}
module.exports = { inside, confined, requireFile, requireOutput, checkTree, redact }
