# ReTeX Workshop 0.5.0 设置参考

运行 **ReTeX: 打开所有设置** 可直接编辑下列选项。用户级设置适用于本机，工作区级设置可在不同项目单独覆盖。下列默认值来自安装包的配置声明。

## 引擎与项目

| 设置 | 默认值 | 适用范围 | 说明 |
| --- | --- | --- | --- |
| `retex.executable` | `""` | 用户 | 本机已安装的 ReTeX 可执行文件绝对路径。留空从 PATH 查找。插件不会下载或安装引擎。 |
| `retex.engine` | `"auto"` | 工作区或用户 | 选择 ReTeX 或由本机 latexmk 调度的原生 LaTeX 引擎。原生模式需要安装相应的 TeX 发行版。 可选值为 `auto`、`lualatex`、`pdflatex`、`native-latexmk`、`native-pdflatex`、`native-xelatex`、`native-lualatex`。 |
| `retex.rootFile` | `""` | 工作区或用户 | 工作区相对路径，例如 paper/main.tex。留空时优先识别 % !TeX root 和最近的主文档。 |
| `retex.outputDirectory` | `"build/retex"` | 工作区或用户 | 相对主文档的构建目录。插件在其下按作业名建立子目录，不支持绝对路径或 ..。 |
| `retex.jobName` | `""` | 工作区或用户 | 输出作业名（不含路径或扩展名）。留空沿用主文档文件名。 |
| `retex.texLiveYear` | `""` | 工作区或用户 | 指定 TeX Live 年份，例如 2026。留空使用引擎默认值。 |
| `retex.texInputs` | `[]` | 工作区或用户 | 额外 TeX 搜索路径，按优先级排列。支持相对路径、// 和 ${workspaceFolder}。 |
| `retex.native.latexmkPath` | `"latexmk"` | 用户 | 原生模式使用的 latexmk 命令名或绝对路径。引擎与辅助工具从 PATH 查找。 |
| `retex.engineCycle` | `[]` | 工作区或用户 | 状态栏循环模式及顺序。至少选择两项，例如 auto 和 native-xelatex。留空或不足两项循环所有模式。命令面板始终显示全部模式。 |

## 构建与增量编译

| 设置 | 默认值 | 适用范围 | 说明 |
| --- | --- | --- | --- |
| `retex.autoBuild` | `true` | 工作区或用户 | 保存 TeX 或 BibTeX 文件后编译，连续保存合并。 |
| `retex.buildDelay` | `600` | 工作区或用户 | 连续保存时合并构建的延迟（毫秒）。 最小值为 0。 最大值为 60000。 |
| `retex.watchOnBuild` | `false` | 工作区或用户 | 手动构建后保留一个 retex --watch 进程，自动增量编译依赖文件。仅适用于 auto。可用停止命令退出。 |
| `retex.checkpointMs` | `0` | 工作区或用户 | 增量编译两次页面检查点的最小间隔（毫秒）。0 沿用引擎默认值。 最小值为 0。 |
| `retex.passes` | `0` | 工作区或用户 | 最大排版轮数。0 由引擎决定，1 为单轮，交叉引用可能尚未稳定。 最小值为 0。 最大值为 100。 |
| `retex.maxExpansions` | `100000000` | 工作区或用户 | 单轮宏展开次数上限。0 表示无限制。 最小值为 0。 |
| `retex.haltOnError` | `false` | 工作区或用户 | 在第一个排版错误处停止。 |
| `retex.draftImages` | `false` | 工作区或用户 | 草稿模式用边框代替图片，提高图像密集文档的编译速度。 |
| `retex.timeoutMs` | `0` | 工作区或用户 | 单次编译、导出或常驻编译中每一轮构建的超时（毫秒）。0 不限制。 最小值为 0。 最大值为 2147483647。 |
| `retex.symbols` | `true` | 工作区或用户 | 生成引用与章节导航索引。关闭可减少长文档的数据传输与解析。 |
| `retex.recorder` | `true` | 工作区或用户 | 写入 .fls 依赖记录。兼容模式的符号索引依赖它，启用索引时将自动打开。 |
| `retex.externalDocuments` | `true` | 工作区或用户 | 对工作区内 xr / xr-hyper 的字面路径自动构建外部文档，隔离辅助文件。关闭后自行提供 .aux。 |
| `retex.externalRounds` | `4` | 工作区或用户 | 相互引用的主文档最多进行几轮联合编译。独立于单个文档的 passes。 最小值为 1。 最大值为 10。 |

## 宏包与环境

| 设置 | 默认值 | 适用范围 | 说明 |
| --- | --- | --- | --- |
| `retex.offline` | `true` | 用户 | 默认禁止 ReTeX 下载宏包。只有用户可更改此项，工作区不能覆盖。 |
| `retex.readLatexmkrc` | `true` | 用户 | 允许 ReTeX 读取有限配置。原生 latexmk 默认使用 -norc，仅显式加载已授权的项目配置。关闭后两者都忽略项目配置。 |
| `retex.ctexFontset` | `"auto"` | 工作区或用户 | auto 仅在 ReTeX 编译 macOS CTeX 文档时使用 Fandol，原生模式沿用原稿。fandol 显式启用，document 关闭。 可选值为 `auto`、`document`、`fandol`。 |
| `retex.cacheDirectory` | `""` | 用户 | RETEX_CACHE 缓存目录。留空使用默认位置。 |
| `retex.repository` | `""` | 用户 | RETEX_REPOSITORY 对应的 TeX Live 宏包镜像地址。 |
| `retex.environment` | `{}` | 用户 | 传给 retex 的额外环境变量，支持 ${workspaceFolder}、${rootDir} 和 ${jobName}。 |
| `retex.shellEscape` | `"disabled"` | 用户 | 允许 TeX 文档调用系统程序的范围。仅可在用户设置中为可信文档启用。 可选值为 `disabled`、`restricted`、`enabled`。 |
| `retex.socket` | `false` | 用户 | 允许文档 Lua 使用网络套接字。仅限用户设置。 |
| `retex.safer` | `false` | 用户 | 使用 -safer 限制 Lua 打开文件和启动程序。 |
| `retex.extraArgs` | `[]` | 用户 | 额外 retex 参数，每项一个参数。由插件管理的输入输出、协议和常驻参数不可重复设置。 |
| `retex.terminalArgs` | `["--help"]` | 用户 | 自定义终端命令的参数模板。每项一个参数，支持 ${rootFile}、${rootDir}、${workspaceFolder} 和 ${jobName}。仅在手动调用并确认参数后执行。 |

## 预览与诊断

| 设置 | 默认值 | 适用范围 | 说明 |
| --- | --- | --- | --- |
| `retex.previewAfterBuild` | `true` | 工作区或用户 | 手动编译成功后打开侧边预览。 |
| `retex.restorePreview` | `false` | 工作区或用户 | 启动插件时，如果当前论文已有成功的构建结果，恢复 PDF 侧边预览。 |
| `retex.bibWarnings` | `false` | 工作区或用户 | 在问题面板列出 BibTeX 的所有元数据警告。完整消息始终保留在编译日志。 |
| `retex.synctex` | `true` | 工作区或用户 | 生成 SyncTeX 文件并启用 PDF 双向定位。 |
| `retex.synctexExecutable` | `"synctex"` | 用户 | SyncTeX 命令名或可执行文件路径。 |
| `retex.showWarnings` | `true` | 工作区或用户 | 在问题面板显示警告。 |
| `retex.showHints` | `false` | 工作区或用户 | 在问题面板显示 retex 的提示。 |
| `retex.verbose` | `false` | 工作区或用户 | 在输出面板显示编译轮次、完整诊断及工具消息。 |

## 导出与印刷

| 设置 | 默认值 | 适用范围 | 说明 |
| --- | --- | --- | --- |
| `retex.export.format` | `"html"` | 工作区或用户 | “按设置导出”的默认格式。独立导出不覆盖预览。 可选值为 `html`、`md`、`docx`、`odt`、`pptx`、`odp`、`svg`、`dvi`、`pdf-ua`、`pdf-x4`、`pdf-x1a`、`pdf,pdf-x4`、`pdf,pdf-x1a`、`pdf`。 |
| `retex.accessible` | `false` | 工作区或用户 | 普通 PDF 构建启用 --accessible 标签和无障碍检查。 |
| `retex.export.outputIntent` | `""` | 工作区或用户 | PDF/X 输出条件（例如 FOGRA39）或 ICC 文件路径。 |
| `retex.export.bleed` | `""` | 工作区或用户 | PDF/X 出血宽度，例如 3mm。 |
| `retex.export.cropMarks` | `false` | 工作区或用户 | 在 PDF/X 出血范围外打印裁切标记。 |
| `retex.export.blackOverprint` | `true` | 工作区或用户 | 允许 PDF/X 中的黑色小字和细线叠印。 |
| `retex.export.htmlAssets` | `"inline"` | 工作区或用户 | HTML 中的字体与图像使用内嵌或独立资源目录。 可选值为 `inline`、`files`。 |
| `retex.export.htmlSplit` | `"none"` | 工作区或用户 | 按章或节拆分 HTML。 可选值为 `none`、`chapter`、`section`。 |
| `retex.export.htmlRasterAbove` | `""` | 工作区或用户 | HTML 中 SVG 超过该大小时栅格化，例如 500k 或 none。 |
| `retex.export.overlays` | `"animations"` | 工作区或用户 | 将 Beamer 叠层导出为动画或独立幻灯片。 可选值为 `animations`、`slides`。 |
| `retex.export.htmlReader` | `true` | 工作区或用户 | 单文件 HTML 导出时另存阅读版，适配宽图并按 .aux 中的唯一编号修复公式及图表锚点。保留原始文件。 |
| `retex.export.htmlArgs` | `[]` | 工作区或用户 | HTML 专用命令行参数数组，覆盖同名设置。支持 `--html-assets=files`、`--html-split=section`、`--html-raster-above=500k`。参阅 [ReTeX 用户手册](https://severin-lemaignan.gitlab.io/retex/retex-manual-8.html#subsection.7.6)。 |

## 格式化 · latexindent

| 设置 | 默认值 | 适用范围 | 说明 |
| --- | --- | --- | --- |
| `retex.format.enabled` | `true` | 工作区或用户 | 提供文档与选区格式化。保存时自动格式化由 VS Code editor.formatOnSave 控制。 |
| `retex.format.executable` | `"latexindent"` | 用户 | latexindent 命令名或绝对路径。 |
| `retex.format.settings` | `"local"` | 工作区或用户 | 选择 YAML 配置来源。 可选值为 `local`、`user`、`defaults`。 |
| `retex.format.yamlFiles` | `[]` | 工作区或用户 | local 模式下按顺序加载的 YAML 文件。相对路径基于工作区，支持 ${fileDirname}。 |
| `retex.format.yaml` | `""` | 工作区或用户 | 附加 -y 参数，例如 defaultIndent: "  "。优先于缩进设置。 |
| `retex.format.indent` | `"yaml"` | 工作区或用户 | 缩进来源。默认尊重 YAML，editor 使用 VS Code 当前编辑器的缩进。 可选值为 `yaml`、`editor`、`spaces`、`tab`。 |
| `retex.format.indentSize` | `2` | 工作区或用户 | spaces 模式的空格数。 最小值为 1。 最大值为 16。 |
| `retex.format.modifyLineBreaks` | `false` | 工作区或用户 | 启用 -m。允许 YAML 规则调整换行。 |
| `retex.format.replacement` | `"off"` | 工作区或用户 | 替换规则，依次对应禁用、-rv、-r 和 -rr。 可选值为 `off`、`respectVerbatim`、`all`、`only`。 |
| `retex.format.gcString` | `false` | 工作区或用户 | 启用 --GCString 计算 Unicode 表格宽度，需要 Perl Unicode::GCString 模块。 |
| `retex.format.extraArgs` | `[]` | 用户 | 附加 latexindent 参数，每项一个。禁止覆盖文件、输出重定向和检查模式。 |
| `retex.format.timeoutMs` | `15000` | 工作区或用户 | 格式化超时（毫秒），0 不限制。 最小值为 0。 最大值为 2147483647。 |
| `retex.format.maxFileSizeKB` | `4096` | 工作区或用户 | 允许格式化的最大文件大小（KiB）。0 不限制。 最小值为 0。 |

## 命令面板

| 命令 | 标识符 |
| --- | --- |
| 编译论文 / Build | `retex.build` |
| 停止编译或监听 / Stop | `retex.cancel` |
| 侧边预览 PDF / Preview | `retex.preview` |
| 定位到 PDF / SyncTeX | `retex.sync` |
| 跳转到论文章节 / Sections | `retex.outline` |
| 查看编译日志 / Output | `retex.log` |
| 在文件管理器显示 PDF / Reveal PDF | `retex.reveal` |
| 打开所有设置 / Settings | `retex.settings` |
| 选择编译引擎 / Select Engine | `retex.engine` |
| 查看当前编译配置 / Inspect Build | `retex.inspect` |
| 开始增量编译 / Watch | `retex.watch` |
| 选择导出格式 / Export | `retex.export` |
| 按设置导出 / Export Default | `retex.exportDefault` |
| 引擎工具与宏包 / Tools | `retex.tools` |
| 格式化文档或选区 / latexindent | `retex.format` |
| 打开格式化配置 / YAML | `retex.formatSettings` |
| 仅检查排版 / Draft | `retex.check` |
| 分析编译耗时 / Profile | `retex.profile` |
| 解释光标处的命令 / Explain | `retex.explain` |
| 运行自定义 retex 命令 / Terminal | `retex.terminal` |
| 切换编译模式 / Cycle Engine | `retex.cycleEngine` |
| 导出 HTML / Export HTML | `retex.exportHtml` |
| 套用 HTML 导出模板 / HTML Presets | `retex.htmlTemplate` |
| 打开 HTML 导出手册 / HTML Manual | `retex.htmlDocs` |
| 检测编译环境 / Check Installation | `retex.doctor` |
| 查看手动安装说明 / Installation Guide | `retex.installGuide` |
| 选择 ReTeX 可执行文件 / Select Executable | `retex.selectExecutable` |
| 撤销当前工作区的 latexmkrc 授权 / Revoke Trust | `retex.revokeTrust` |
