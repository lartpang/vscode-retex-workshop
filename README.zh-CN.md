![ReTeX Workshop — 在 VS Code 中编写 LaTeX](assets/poster.jpg)

<img src="assets/logo.png" align="right" width="72" height="72" alt="ReTeX Workshop 图标">

[English](README.md) · **简体中文** · [下载 VSIX](https://github.com/lartpang/vscode-retex-workshop/releases/latest)

**ReTeX Workshop** 让你在 VS Code 里编写 LaTeX，随时切换 [ReTeX](https://gitlab.com/severin-lemaignan/retex) 和原生 TeX Live 引擎，在源码旁预览 PDF。

> **欢迎试用。** 插件还在早期迭代，ReTeX 引擎本身也在快速更新。使用中可能遇到 Bug，不同引擎的排版也可能有差异。欢迎在 [GitHub Issues](https://github.com/lartpang/vscode-retex-workshop/issues) 反馈问题或提出建议。

## 功能

- 保存时自动编译，ReTeX Auto 模式还可开启增量监听。
- 补全文献引用、跳转到定义，用 `xr` 或 `xr-hyper` 让[正文与附录相互引用](examples/cross-reference)。
- 用 SyncTeX 在源码与 PDF 之间双向定位，用 `latexindent` 格式化文档或选区，用 ReTeX 导出 HTML。

## 安装与编译

当前 VSIX 适用于 **Apple Silicon Mac 和 VS Code 1.100.0 及以上版本**。插件界面统一使用英文。在命令面板运行 **Extensions: Install from VSIX…**，选择下载的 `.vsix` 文件。插件不会自动安装工具。

### 便携使用 ReTeX

1. [下载官方 Apple Silicon 预编译包](https://gitlab.com/severin-lemaignan/retex/-/releases/permalink/latest/downloads/retex-aarch64-macos.tar.gz)，解压后将可执行文件 `retex` 放在自己选定的目录。
2. 打开可信项目，运行 **ReTeX: Select Executable**，选中 `retex` 以设置 `retex.executable`，再运行 **ReTeX: Check Installation**。无需自行编译或修改 `PATH`。

ReTeX 可以复用本机 TeX Live 的宏包和字体。**插件默认以离线模式运行 ReTeX。** 如果没有安装 TeX Live，可将兼容的[宏包归档](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#subsection.2.6)（`retex-NAME-YEAR.tar.xz`）放在 `retex` 所在目录，或在 VS Code **用户设置**中关闭 `retex.offline`，允许引擎按需下载缺失的宏包。

已安装 Rust 的用户也可以运行 `cargo install retex`。如果 macOS 阻止启动，或需要其他平台的版本，请参阅[官方安装指南](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#section.2)。

### 编译

点击状态栏的引擎名称切换模式。原生模式只需安装包含 `latexmk` 和所选引擎的 [TeX Live](https://tug.org/texlive/)，无需安装 ReTeX。

在 `.tex` 编辑器右上角点击 **▶** 或按 **⌘⌥B** 编译。按 **⌘⌥V** 打开 PDF 预览，按 **⌘⌥J** 定位当前行。双击 PDF 正文返回源码。

## 配置

运行 **ReTeX: Settings** 配置工具路径。要在 ReTeX Auto 和原生 XeLaTeX 之间切换，并将 `latexindent` 设为默认格式化工具，可在 `.vscode/settings.json` 中加入以下配置。

```json
{
  "retex.engine": "auto",
  "retex.engineCycle": ["auto", "native-xelatex"],
  "[latex]": { "editor.defaultFormatter": "lartpang.retex-workshop" }
}
```

项目中的 `latexmkrc` 可执行 Perl 代码，请仅在信任其内容时授权。导出网页时，运行 **ReTeX: HTML Presets**，可选择单页、按章或按节导出。

[查看全部设置与命令（英文）](SETTINGS.md)
