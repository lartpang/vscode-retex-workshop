# ReTeX Workshop for VS Code

A VS Code extension for LaTeX with ReTeX and native TeX Live, cross-document references, PDF preview with SyncTeX, latexindent formatting, and HTML export.

在 VS Code 中使用 [ReTeX](https://gitlab.com/severin-lemaignan/retex) 和原生 TeX Live 编写 LaTeX 文档。点击状态栏即可切换引擎，支持增量构建、跨文档引用、PDF 双向定位、章节导航、引用补全、latexindent 格式化和 HTML 导出。插件只调用本机已有的工具。

[下载 VSIX](https://github.com/lartpang/vscode-retex-workshop/releases/latest) · [设置与命令](SETTINGS.md) · [跨文档示例](examples/cross-reference) · [验证记录](VALIDATION.md) · [版本记录](CHANGELOG.md)

## 快速开始

首个公开版本适用于 macOS Apple Silicon 和 VS Code 1.100.0 及以上版本。若已安装本地测试版 `local-retex.retex-workshop`，请先停用或卸载旧版，避免重复编译。使用过旧版格式化配置时，将 `editor.defaultFormatter` 更新为 `lartpang.retex-workshop`。

1. 在 Apple Silicon Mac 的 VS Code 中执行 **Extensions: Install from VSIX…**，选择 retex-workshop-darwin-arm64.vsix。运行 **ReTeX: 检测编译环境**，按需配置已安装的工具。
2. 在可信工作区中打开主文件或章节，点击编辑器右上角的三角形。保存时会自动编译。若已安装 LaTeX Workshop，可在本工作区停用它以免重复构建或快捷键冲突。
3. 运行 **ReTeX: 打开所有设置**，可在 VS Code 设置页按六组调整。运行 **ReTeX: 查看当前编译配置**，检查解析出的主文件、引擎路径、参数、产物与日志。没有写入设置时使用插件默认值。

| 操作 | macOS | 命令 |
| --- | --- | --- |
| 编译当前论文 | ⌘⌥B | ReTeX: 编译论文 |
| 右侧打开 PDF | ⌘⌥V | ReTeX: 侧边预览 PDF |
| 从当前行定位 PDF | ⌘⌥J | ReTeX: 定位到 PDF |
| 跨文件跳转章节 | ⌘⌥O | ReTeX: 跳转到论文章节 |
| 定义跳转 | F12 | Go to Definition |
| 文档格式化 | ⇧⌥F | Format Document |
| 格式化当前选区或文档 | 命令面板 | ReTeX: 格式化文档或选区 |

PDF 中双击正文可返回源码，单击内部链接可跳转。首次成功编译后，在引用和交叉引用参数中补全。注释、浮动体、生成文件与源码的位置不一定逐行对应。

## 检测与手动安装

插件只调用本机工具。VSIX 包含 PDF.js 预览组件，不含 TeX 引擎。插件没有引擎下载、安装、更新或修复功能，也不会修改系统 PATH。

- **ReTeX: 检测编译环境** 列出 retex、latexmk、pdflatex、xelatex、lualatex、kpsewhich、synctex 和 latexindent 的路径、版本或失败原因。启动时只检查当前编译模式的入口程序。
- **ReTeX: 查看手动安装说明** 提供操作步骤及官方文档。选择 [ReTeX 发行版](https://severin-lemaignan.gitlab.io/retex/retex-manual-3.html#section.2) 中与系统及架构匹配的版本，按官方步骤自行安装并运行 retex --version。**选择 ReTeX 可执行文件** 可验证和保存已有路径，留空时使用 PATH。
- 原生模式可以在没有 ReTeX 的环境中编译 PDF。请自行准备带 latexmk 和所选引擎的 [TeX Live](https://tug.org/texlive/) 或 MacTeX，并用 latexmk -v 验证。需要时用 retex.native.latexmkPath 指向本机 latexmk。PDF 双向定位需要 synctex，格式化需要 latexindent。HTML 等导出及性能分析需要 ReTeX。

## 选择编译模式

点击左下角的 **⇄ ReTeX · Auto** 循环切换，或在命令面板中使用 **ReTeX: 选择编译引擎** 直接选择。切换会结束当前编译和监听，写入项目的 retex.engine，下一次编译生效。上一次成功的 PDF 会保留到新编译成功。编译时点击旁边的状态按钮可以取消。

| retex.engine | 实际调用 | 适用场景 |
| --- | --- | --- |
| auto | retex 自动选择 | 日常写作、增量监听、JSON 诊断 |
| lualatex | retex --compat=lualatex | LuaLaTeX 兼容模式 |
| pdflatex | retex --compat=pdflatex | 实验性 pdfLaTeX 兼容模式 |
| native-latexmk | latexmk | 沿用项目的 $pdf_mode，未指定时使用 pdfLaTeX |
| native-pdflatex | latexmk -pdf | 原生 pdfLaTeX |
| native-xelatex | latexmk -pdfxe | 原生 XeLaTeX |
| native-lualatex | latexmk -pdflua | 原生 LuaLaTeX |

默认循环所有模式。若只在快速预览和原生 XeLaTeX 间切换，可在项目设置中写入以下内容，命令面板仍保留全部选项。

~~~json
{
  "retex.engine": "auto",
  "retex.engineCycle": ["auto", "native-xelatex"]
}
~~~

### 脚本权限与隐私

- 原生模式和版本检测始终使用 -norc，不自动加载系统、用户或项目配置。启用用户设置 retex.readLatexmkrc 后，手动编译检测到 .latexmkrc 或 latexmkrc 时可以选择跳过、仅允许本次或信任当前版本。保存自动编译会跳过未授权的文件。配置更改后需要重新授权，运行 **ReTeX: 撤销当前工作区的 latexmkrc 授权** 可以清除记录。
- 允许后使用 -r 加载该版本的临时副本，工作目录仍为主文档目录。依赖配置文件自身路径的脚本可能需要调整。授权只核对该配置文件本身，无法约束其中引用的其他脚本。Perl 代码可以使用本机账户权限，禁用 shell escape 无法限制这类脚本。仅在可信项目中编译。
- 默认离线。只有用户设置能调整 retex.offline、retex.repository、retex.cacheDirectory 和脚本读取策略。插件只向工具传递常用系统路径、区域、字体、Perl 模块路径和 TeX 环境变量。需要补充时在用户级 retex.environment 中明确列出传给 ReTeX 的变量，避免传入凭据。
- 插件检查主文件、已识别的本地依赖、索引和输出的实际路径，并拒绝输出目录中的文件链接。插件没有为外部编译器提供操作系统沙盒。自定义宏、原生工具及已授权脚本仍可自行访问文件或网络。
- 插件生成的构建日志和验证记录会替换工作区、用户及临时目录前缀。外部工具自己的 .log、.fls、.synctex.gz 等文件可能包含原文或本机路径，不应直接发布。

插件统一指定输出目录、辅助目录和非交互构建选项。ReTeX 只读取它支持的部分 latexmkrc 设置。两种兼容模式及原生模式解析传统日志、.fls 和 .aux。字体、宏包版本与编译参数会影响排版，ReTeX 兼容模式无法保证和原生引擎逐页相同。

打开 .tex 或 .ltx 文件后，可直接点击编辑器右上角 ▶，或用 VS Code 的 **运行生成任务**（macOS ⌘⇧B，Windows/Linux Ctrl+Shift+B）选择 **ReTeX: 编译当前论文**。构建任务执行一次后退出。需要固定入口时，可将下面的任务加入 .vscode/tasks.json 的 tasks 数组，省略 file 会使用当前编辑器。插件不会覆盖已有默认任务。

~~~json
{
  "type": "retex",
  "task": "build",
  "file": "main.tex",
  "label": "编译主论文",
  "group": { "kind": "build", "isDefault": true }
}
~~~

- **普通编译** 默认保存后等待 600 ms，同一主文件的连续保存合并。手动编译先保存当前活动文档，其他文件使用磁盘版本。自动编译由 retex.autoBuild 控制。
- **开始增量编译** 在 auto 下常驻一个 retex --watch 进程，跟踪已读取的依赖。修改依赖后由引擎重编译，插件不再重复触发该主文档的保存构建。可打开 retex.watchOnBuild，在手动编译时自动开始监听。停止按钮或“停止编译或监听”结束常驻进程。切换主文档的监听会停止上一个监听。兼容和原生模式沿用保存编译。
- **仅检查排版** 在 ReTeX 下调用 -draftmode，在原生模式下执行独立构建。两者都不覆盖上次预览 PDF。**分析编译耗时** 在输出面板显示耗时分布。草稿图像会把图片替换成占位框，正式构建前请关闭。
- **引擎工具与宏包** 提供版本、参数、预热格式、查询宏包、PDF/X 检查等。**解释光标处的命令** 查询引擎对命令的说明。

## 主文档与文件

retex.rootFile 可指定工作区相对主文件。默认先识别 % !TeX root = ../main.tex，再识别本文件的 \documentclass，最后逐级查找最近的 main.tex 或唯一主文档。多篇论文共用一个工作区时建议留空。

默认相对主文档写入 build/retex/作业名/，包含 PDF、SyncTeX、symbols.json、build.log。work/ 和各模式的 work-*/ 隔离中间产物。默认保留辅助文件，便于后续编译。失败时保留成功的 PDF。取消或失败后可从输出面板或 work 目录检查日志。共享文献库保存后会重建会话中已索引且使用该文献库的论文。默认隐藏大量 BibTeX 元数据警告，打开 retex.bibWarnings 可在问题面板逐条查看。

在 ReTeX 模式下，macOS 使用 CTeX 且主文档未指定 fontset、目录没有 ctexopts.cfg 时，auto 字体策略借助独立搜索目录指定 Fandol。retex.ctexFontset 选 document 可沿用原稿配置。字体可能影响断行与分页。

## 跨文档编译

一篇论文分成多章时，在主文档使用 \input 或 \include，在章节顶部写上 % !TeX root = ../main.tex。两篇各自生成 PDF 的论文可以通过 [xr](https://ctan.org/pkg/xr) 或 xr-hyper 导入对方的标签。以下两个文件放在同一个目录，打开 paper.tex 点击 ▶。

~~~tex
% paper.tex
\documentclass{article}
\usepackage{xr}
\externaldocument[S-]{supp}
\begin{document}
\section{Paper}\label{sec:paper}
See supplementary Section~\ref{S-sec:data}.
\end{document}
~~~

~~~tex
% supp.tex
\documentclass{article}
\usepackage{xr}
\externaldocument[P-]{paper}
\begin{document}
\section{Data}\label{sec:data}
See Section~\ref{P-sec:paper} of the paper.
\end{document}
~~~

- 单向引用只需在引用方声明外部文档。相对路径从当前主文件目录起算，例如 \externaldocument[S-]{../supp/supp}。文件名通常省略 .tex。前缀避免同名标签冲突，编译后可在带前缀的引用上按 F12。
- 插件先编译依赖，再把所需的 .aux 内容放进引用方的隔离目录。互相引用时，仅重跑导入内容发生变化的文档，默认最多 4 轮，由 retex.externalRounds 控制。达到上限报错，保留上次成功发布的 PDF。停止条件是辅助文件稳定，拼写错误、缺少标签仍需检查编译警告。
- 首次构建后，开启 retex.autoBuild 时，在 VS Code 保存已识别的源文件会重新构建关联论文。此时使用保存事件代替单文档 --watch，外部程序改动文件后请手动构建。一次联合构建使用同一种引擎模式。每个主文件要有独立输出路径，同目录多篇论文请留空 retex.jobName。
- 自动处理同一工作区文件夹内写明路径的 .tex 文件及常用的 \input、\include 前言。扫描会跳过明确禁用的分支、文档结束后的内容及无法判断的条件分支。宏拼接路径和自定义导入命令不保证识别。仅有 .aux 时可用 retex.texInputs 提供其目录。如已有自己的脚本，可关闭 retex.externalDocuments。构建不会修改原稿，也不会重写 xr-hyper 的外部 PDF 链接。需要可点击链接时，要根据发布后的 PDF 相对位置指定目标，并使用支持跨文件跳转的阅读器。

## 格式化

使用 VS Code 的 **Format Document With…** 选择 ReTeX Workshop，或者调用插件命令。整篇与按行选区都读取未保存的编辑器内容。结果作为可撤销编辑返回，不调用覆盖参数。进程取消、文档版本变化、超时或错误时丢弃输出。临时日志单独存放并在完成后清除。

默认从当前文件目录向工作区根查找最近的 localSettings.yaml、.localSettings.yaml、latexindent.yaml、.latexindent.yaml。也可按顺序指定 retex.format.yamlFiles。**打开格式化配置** 打开配置或创建未保存的 YAML 草稿。defaults 模式仅使用 latexindent 内置默认值，忽略自定义缩进和 YAML。涉及换行或替换的选区使用 latexindent 4.0 的 --lines，请使用兼容版本。

下面是一份可选工作区配置。插件本身不会替你开启保存格式化。

~~~json
{
  "retex.engine": "auto",
  "retex.watchOnBuild": true,
  "retex.format.indent": "editor",
  "retex.export.format": "html",
  "[latex]": {
    "editor.defaultFormatter": "lartpang.retex-workshop",
    "editor.formatOnSave": true,
    "editor.insertSpaces": true,
    "editor.tabSize": 2
  }
}
~~~

## HTML 与其他导出

每次 HTML 导出都在作业目录下创建独立的 **publish-html-随机后缀** 目录。里面只包含本次生成的 HTML 页面、阅读版和适用的样式、字体、图片资源。请只分享本次发布目录。构建记录保留在 work-html/build.log。旧版 exports/html 不会被自动清理，可能仍有日志、源码路径和辅助文件，建议重新导出。发布前请检查 HTML 本身的可见内容与链接。

通过 **ReTeX: 套用 HTML 导出模板** 选择内嵌单页、外置资源单页、按章或按节拆分，也可临时编辑 JSON 数组。**ReTeX: 导出 HTML** 直接使用当前设置。模板控制导出参数，未提供自定义 HTML 页面骨架。参数详见 [ReTeX 手册第 7.6 节](https://severin-lemaignan.gitlab.io/retex/retex-manual-8.html#subsection.7.6)，在命令面板中也可直接打开。

将以下内容合并到 settings.json 即可长期使用。插件自动传入 -output-format=html。数组内的参数覆盖同名图形设置，选择临时模板时会用本次数组替代已保存的数组。单页的 none 和内嵌的 inline 对应省略引擎的相应开关。

~~~json
{
  "retex.export.htmlArgs": [
    "--html-assets=files",
    "--html-split=section",
    "--html-raster-above=500k"
  ]
}
~~~

运行 **选择导出格式** 或 **按设置导出**。导出和性能分析独立使用 retex 自动模式，其他格式产物位于 exports/格式/，保留预览 PDF。HTML 默认为单文件，支持按章或节拆分。选择外置资源时复制文件需同时携带资源目录。默认另存 .reader.html 阅读版，补充能按唯一编号匹配的公式、图表锚点和窄屏样式。原始 .html 保留。拆分 HTML 不创建阅读版。HTML、Markdown、Office、OpenDocument 等导出仍属上游实验功能，公式可能为 SVG，复杂版式需复核。PDF/UA、PDF/X 仍需满足相应的文档条件。

## 高级配置

安装包在设置中提供常用构建参数。retex.extraArgs 用于未单列的单参数开关，带值时写成 --name=value，输入输出、常驻、协议及交互模式等由插件管理。可在用户设置中通过 retex.environment 传入额外环境变量。retex.terminalArgs 定义独立命令模板。**运行自定义 retex 命令** 会先显示 JSON 参数数组供确认，再以受限环境启动非交互进程，结果显示在输出面板，适用于无需输入的 CLI，例如 ["packages","list"]。它不追加标准构建选项，也不负责预览、保护输出或解析日志。仅对可信项目运行。

普通构建默认禁用 shell escape、Lua socket 和联网下载。机器级设置（可执行文件、命令行参数、权限及环境变量）请在用户设置中配置。无需修改 VS Code 全局 PATH。

## 开发与验证

进入插件目录，使用 Node.js 24 与 npm。打包只准备 PDF.js。完整集成测试需要本机安装的 ReTeX、TeX Live 与 Poppler。若 retex 未在 PATH 中，请为测试和演示进程设置 RETEX_BIN 为已有可执行文件的绝对路径。

~~~sh
npm ci --ignore-scripts
npm run assets
npm test
npm run package
npm run test:vsix
node scripts/open.js
~~~

默认测试仅使用生成的临时工作区，保留 VS Code 工作区信任机制。受限模式下验证插件没有激活，再由单独的 Node 测试进程调用安装包的编译模块。npm run test:vsix -- --interactive 用于在本机手动信任该临时测试空间，继续测试按钮、预览和保存事件。npm run test:vscode 使用开发目录。

运行 `npm run test:papers` 可额外验证自动生成的多文件论文和参考文献。若已按 `VALIDATION.md` 在插件目录下准备官方 lshort-zh-cn 样例，还会测试两种引擎的页数和索引。脚本不读取仓库上级的论文。测试结束后删除临时工作区，脱敏摘要位于 `build/`。

`node scripts/open.js` 在独立配置窗口中打开内置跨文档示例。可传入指定的 .tex 文件，窗口将打开该文件及其所在目录。


## License

ReTeX Workshop is source-available under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). The license includes restrictions on Anthropic and related parties. See the [license project](https://github.com/the-shop/mitnc) for background.

Third-party components retain their original licenses. The packaged PDF.js viewer and worker are distributed under Apache-2.0. See [NOTICE.md](NOTICE.md).

## 发布到 GitHub Releases

维护者先更新 `package.json`、`package-lock.json` 和 `CHANGELOG.md`，运行 `node scripts/reference.js` 更新设置文档，再将这些变更提交并推送到 `main`。确认当前提交和版本号正确后执行以下命令。

~~~sh
version=$(node -p "require('./package.json').version")
git tag -a "v$version" -m "ReTeX Workshop $version"
git push origin "refs/tags/v$version"
~~~

[Publish VSIX](https://github.com/lartpang/vscode-retex-workshop/actions/workflows/release.yml) 只接受指向 `main` 历史中提交的正式版本标签 `vX.Y.Z`。工作流在 macOS 上运行单元测试，打包并检查 darwin-arm64 VSIX，再由独立任务创建 GitHub Release，附上插件和 `SHA256SUMS.txt`。在同一目录下载两个文件后，可用 `shasum -a 256 -c SHA256SUMS.txt` 检查文件完整性。

如需补发已有标签，在 Actions 中选择 **Publish VSIX → Run workflow**，选择 `main` 并填写标签名。工作流从该标签构建，不移动标签，也不覆盖已有 Release。发布只使用 GitHub 为当前任务提供的令牌。真实引擎与 VS Code 集成测试仍在本机单独运行。此流程不发布到 VS Code Marketplace。
