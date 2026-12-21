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

The current VSIX requires **Apple Silicon and VS Code 1.100.0+**. Extension menus and messages use English in every VS Code display language. Run **Extensions: Install from VSIX…** and select the downloaded `.vsix`. The extension never installs tools for you.

### ReTeX without a system-wide install

1. [Download the official Apple Silicon binary](https://gitlab.com/severin-lemaignan/retex/-/releases/permalink/latest/downloads/retex-aarch64-macos.tar.gz). Extract the archive and keep the `retex` executable in a folder of your choice.
2. Open a trusted project. Run **ReTeX: Select Executable** to set `retex.executable`, then run **ReTeX: Check Installation**. You can leave `PATH` unchanged.

ReTeX can use packages and fonts from an existing TeX Live installation. **The extension runs ReTeX offline by default.** Without TeX Live, place a compatible [package bundle](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#subsection.2.6) (`retex-NAME-YEAR.tar.xz`) beside `retex`, or turn off `retex.offline` in **User Settings** to let the engine download missing packages.

If you use Rust, you can also run `cargo install retex`. See the [installation guide](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#section.2) for macOS launch restrictions and other platforms.

### Build

Click the engine name in the status bar to switch modes. Native modes use [TeX Live](https://tug.org/texlive/) with `latexmk` and the selected engine, and work without ReTeX.

Click **▶** in a `.tex` editor or press **⌘⌥B** to build. Press **⌘⌥V** to preview the PDF and **⌘⌥J** to find the current line. Double-click the PDF to return to the source.

## Configure

Run **ReTeX: Settings** to set tool paths. To switch between ReTeX Auto and native XeLaTeX and use `latexindent` as your formatter, add this to `.vscode/settings.json`.

```json
{
  "retex.engine": "auto",
  "retex.engineCycle": ["auto", "native-xelatex"],
  "[latex]": { "editor.defaultFormatter": "lartpang.retex-workshop" }
}
```

Only approve a project’s `latexmkrc` if you trust its Perl code. For HTML, run **ReTeX: HTML Presets** to choose a single page or split by chapter or section.

[All settings and commands](SETTINGS.md)
