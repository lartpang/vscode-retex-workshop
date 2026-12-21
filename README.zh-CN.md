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

使用 **VS Code 桌面版 1.100.0 及以上版本**。Windows、macOS 和 Linux 的不同处理器架构共用一个[通用安装包](https://github.com/lartpang/vscode-retex-workshop/releases/latest/download/retex-workshop.vsix)。在命令面板运行 **Extensions: Install from VSIX…**，选择 `retex-workshop.vsix`。插件市场标识为 `lartpang.retex-workshop`。

请按系统安装 ReTeX 或原生 TeX Live 工具，选择引擎后运行 **ReTeX: Check Installation**。Windows 下请选择工具的 `.exe` 文件。插件需要运行本地程序，请在可信工作区中使用。

### 便携使用 ReTeX

1. 在 [ReTeX 发布页](https://gitlab.com/severin-lemaignan/retex/-/releases)选择适合当前平台的版本，解压后将可执行文件放在自己选定的目录。
2. 打开可信项目，运行 **ReTeX: Select Executable**，选中 `retex` 以设置 `retex.executable`，再运行 **ReTeX: Check Installation**。无需自行编译或修改 `PATH`。

ReTeX 可以复用本机 TeX Live 的宏包和字体。**插件默认以离线模式运行 ReTeX。** 如果没有安装 TeX Live，可将兼容的[宏包归档](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#subsection.2.6)（`retex-NAME-YEAR.tar.xz`）放在 `retex` 所在目录，或在 VS Code **用户设置**中关闭 `retex.offline`，允许引擎按需下载缺失的宏包。

已安装 Rust 的用户也可以运行 `cargo install retex`。如果 macOS 阻止启动，或需要其他平台的版本，请参阅[官方安装指南](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#section.2)。

## 从写作到投稿

在工作区打开 `.tex` 文件，点击**状态栏的引擎名称**依次切换模式，或运行 **ReTeX: Select Engine** 直接选择七种模式中的任意一种。VS Code 会为当前项目记住选择。切换时会停止正在进行的编译和监听，点击 **▶** 或按 **Ctrl+Alt+B**（macOS 为 **⌘⌥B**）即可重新编译。

如果期刊要求使用 pdfLaTeX，日常写作可用 **ReTeX · Auto**，预览模板时切到 **ReTeX · pdfLaTeX**，投稿前再用 **Native · pdfLaTeX** 生成最终 PDF。**兼容模式下的数学公式间距、换行和分页都可能有差异。** 请用期刊指定的引擎编译并检查最终版。

| 使用场景 | 状态栏显示 | `retex.engine` |
| --- | --- | --- |
| 日常写作，自动选择引擎，可开启 **ReTeX: Watch** 增量监听 | ReTeX · Auto | `auto` |
| 预览 pdfLaTeX 模板（实验性兼容模式） | ReTeX · pdfLaTeX | `pdflatex` |
| 预览 LuaLaTeX 模板 | ReTeX · LuaLaTeX | `lualatex` |
| 生成期刊要求的 pdfLaTeX 投稿稿件 | Native · pdfLaTeX | `native-pdflatex` |
| 模板指定 XeLaTeX 时直接使用 | Native · XeLaTeX | `native-xelatex` |
| 用原生 LuaLaTeX 复核模板排版 | Native · LuaLaTeX | `native-lualatex` |
| 沿用已授权的项目 `latexmkrc` 中的 `$pdf_mode`，默认使用 pdfLaTeX | Native · latexmk | `native-latexmk` |

原生模式只需安装包含 `latexmk` 和所选引擎的 [TeX Live](https://tug.org/texlive/)，无需安装 ReTeX。

按 **Ctrl+Alt+V** 打开 PDF 预览，按 **Ctrl+Alt+J** 定位当前行（macOS 分别为 **⌘⌥V** 和 **⌘⌥J**）。双击 PDF 正文返回源码。

> **对比排版时，请在重新编译前另存第一份 PDF。** 各模式的辅助文件分开保存，最终 PDF 共用同一路径。主文件为 `main.tex` 时默认输出到 `build/retex/main/main.pdf`。

## 配置

运行 **ReTeX: Settings** 配置工具路径。在 `.vscode/settings.json` 中加入以下配置，即可让状态栏仅按上述 pdfLaTeX 投稿流程切换三种模式，并将 `latexindent` 设为默认格式化工具。

```json
{
  "retex.engine": "auto",
  "retex.engineCycle": ["auto", "pdflatex", "native-pdflatex"],
  "[latex]": { "editor.defaultFormatter": "lartpang.retex-workshop" }
}
```

`retex.engineCycle` 至少要包含两种不同模式，否则状态栏会循环切换全部七种模式。**ReTeX: Select Engine** 始终列出全部模式。

项目中的 `latexmkrc` 可执行 Perl 代码，请仅在信任其内容时授权。导出网页时，运行 **ReTeX: HTML Presets**，可选择单页、按章或按节导出。

[查看全部设置与命令（英文）](SETTINGS.md)

## 隐私

插件在本地调用工具，没有内置遥测。外部工具和已授权脚本可以自行访问文件或网络。日志、SyncTeX 文件和导出结果可能包含源文档内容及本机路径，分享前请先检查。
