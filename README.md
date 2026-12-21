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

Use **VS Code Desktop 1.100.0+** on Windows, macOS or Linux. The same [universal VSIX](https://github.com/lartpang/vscode-retex-workshop/releases/latest/download/retex-workshop.vsix) works across CPU architectures. Run **Extensions: Install from VSIX…** and select `retex-workshop.vsix`. The Marketplace extension ID is `lartpang.retex-workshop`.

Install the tools for your platform separately. Choose ReTeX or a native TeX Live engine, then run **ReTeX: Check Installation**. On Windows, use the tool's `.exe` file. The extension runs local processes and requires a trusted workspace.

### ReTeX without a system-wide install

1. Choose a compatible build from the [ReTeX releases](https://gitlab.com/severin-lemaignan/retex/-/releases). Extract the archive and keep the executable in a folder of your choice.
2. Open a trusted project. Run **ReTeX: Select Executable** to set `retex.executable`, then run **ReTeX: Check Installation**. You can leave `PATH` unchanged.

ReTeX can use packages and fonts from an existing TeX Live installation. **The extension runs ReTeX offline by default.** Without TeX Live, place a compatible [package bundle](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#subsection.2.6) (`retex-NAME-YEAR.tar.xz`) beside `retex`, or turn off `retex.offline` in **User Settings** to let the engine download missing packages.

If you use Rust, you can also run `cargo install retex`. See the [installation guide](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#section.2) for other platforms.

### First launch on macOS

If the version check times out or macOS stops the process, the extension checks for a download quarantine flag. This flag alone cannot confirm that Gatekeeper blocked ReTeX. The extension never removes it.

1. If macOS says it cannot verify the developer, check that the file came from the official release and has not been modified. If macOS reports malware or damage, stop and get a fresh copy.
2. For a verified copy, select **Open Privacy & Security** or open **System Settings → Privacy & Security** on the Mac running ReTeX. Look for **Open Anyway** next to `retex`. See [Apple’s guide](https://support.apple.com/en-us/102445) for details.
3. Return to VS Code and choose **Retry**. **Select Executable** saves the path only after verification succeeds. If you dismissed the notification, run **ReTeX: Select Executable** again.

## From draft to submission

Open a `.tex` file in your workspace. Click the **engine name in the status bar** to cycle through modes, or run **ReTeX: Select Engine** to pick any of the seven directly. VS Code remembers your choice for the project. Switching stops any active build or Watch session. Click **▶** or press **Ctrl+Alt+B** (**⌘⌥B** on macOS) to rebuild.

For a journal that requires pdfLaTeX, try **ReTeX · Auto** while writing, **ReTeX · pdfLaTeX** to preview the template, then **Native · pdfLaTeX** for the submission PDF. **Compatibility mode can change math spacing, line breaks and pagination.** Check the final PDF with the engine the publisher specifies.

| When to use it | Status bar | `retex.engine` |
| --- | --- | --- |
| Draft with automatic engine selection and optional **ReTeX: Watch** | ReTeX · Auto | `auto` |
| Preview a pdfLaTeX template (experimental) | ReTeX · pdfLaTeX | `pdflatex` |
| Preview a LuaLaTeX template | ReTeX · LuaLaTeX | `lualatex` |
| Produce the final PDF for a pdfLaTeX submission | Native · pdfLaTeX | `native-pdflatex` |
| Use this directly when the template requires XeLaTeX | Native · XeLaTeX | `native-xelatex` |
| Check a LuaLaTeX template with the native engine | Native · LuaLaTeX | `native-lualatex` |
| Follow an approved project `latexmkrc` setting for `$pdf_mode` (defaults to pdfLaTeX) | Native · latexmk | `native-latexmk` |

Native modes require [TeX Live](https://tug.org/texlive/) with `latexmk` and the selected engine. They work without ReTeX.

Press **Ctrl+Alt+V** to preview the PDF and **Ctrl+Alt+J** to find the current line (**⌘⌥V** and **⌘⌥J** on macOS). Double-click the PDF to return to the source.

> **Comparing builds?** Save a copy of the first PDF before rebuilding. Modes keep separate auxiliary files but share the final PDF path (`build/retex/main/main.pdf` by default for `main.tex`).

## Configure

Run **ReTeX: Settings** to set tool paths. To cycle through just the three pdfLaTeX workflow steps above and use `latexindent` as your formatter, add this to `.vscode/settings.json`.

```json
{
  "retex.engine": "auto",
  "retex.engineCycle": ["auto", "pdflatex", "native-pdflatex"],
  "[latex]": { "editor.defaultFormatter": "lartpang.retex-workshop" }
}
```

Set `retex.engineCycle` to at least two distinct modes, or the status bar cycles through all seven. **ReTeX: Select Engine** always lists every mode.

Only approve a project’s `latexmkrc` if you trust its Perl code. For HTML, run **ReTeX: HTML Presets** to choose a single page or split by chapter or section.

[All settings and commands](SETTINGS.md)

## Privacy

The extension runs tools locally and has no built-in telemetry. External tools and approved scripts have their own file and network access. Review logs, SyncTeX files and exports before sharing them. They can contain source text and local paths.
