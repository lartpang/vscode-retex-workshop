![ReTeX Workshop — LaTeX for VS Code](assets/poster.jpg)

<img src="assets/logo.png" align="right" width="72" height="72" alt="ReTeX Workshop logo">

**English** · [简体中文](README.zh-CN.md) · [Download VSIX](https://github.com/lartpang/vscode-retex-workshop/releases/latest)

**ReTeX Workshop** lets you write LaTeX in VS Code, switch between [ReTeX](https://gitlab.com/severin-lemaignan/retex) and native TeX Live engines, and preview the PDF beside your source.

> **ReTeX Workshop is in early development.** The ReTeX engine is also changing rapidly. You may encounter bugs or see layout differences between engines. We’d love to hear how it works for you. [Report a bug or suggest a feature](https://github.com/lartpang/vscode-retex-workshop/issues).

## Features

- Build on save, or use **Watch** for incremental builds in ReTeX Auto.
- Complete citations, jump to definitions, and [cross-reference separate documents](examples/cross-reference) with `xr` or `xr-hyper`.
- Jump between source and PDF with SyncTeX, format selections with `latexindent`, and export HTML with ReTeX.

## Install and build

1. On **macOS with Apple Silicon** and **VS Code 1.100.0+**, run **Extensions: Install from VSIX…** and select the downloaded `.vsix`.
2. Install [ReTeX](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#section.2) or [TeX Live](https://tug.org/texlive/) with `latexmk` and your preferred engine. The extension never installs tools for you.
3. Open a trusted project and run **ReTeX: Check Installation** from the Command Palette. Click the status bar engine name to switch modes, then click **▶** in a `.tex` editor or press **⌘⌥B**.

Press **⌘⌥V** to open the PDF preview and **⌘⌥J** to find the current line. Double-click the PDF to return to the source.

## Configure

Run **ReTeX: Settings** to set tool paths. To switch between ReTeX Auto and native XeLaTeX and use `latexindent` as your formatter, add this to `.vscode/settings.json`.

```json
{
  "retex.engine": "auto",
  "retex.engineCycle": ["auto", "native-xelatex"],
  "[latex]": { "editor.defaultFormatter": "lartpang.retex-workshop" }
}
```

ReTeX runs offline by default. Only approve a project’s `latexmkrc` if you trust its Perl code. For HTML, run **ReTeX: HTML Presets** to choose a single page or split by chapter or section.
