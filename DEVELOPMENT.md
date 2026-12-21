# ReTeX Workshop 开发指南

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

## 发布到 GitHub Releases

维护者先更新 `package.json`、`package-lock.json` 和 `CHANGELOG.md`，运行 `node scripts/reference.js` 更新设置文档，再将这些变更提交并推送到 `main`。确认当前提交和版本号正确后执行以下命令。

~~~sh
version=$(node -p "require('./package.json').version")
git tag -a "v$version" -m "ReTeX Workshop $version"
git push origin "refs/tags/v$version"
~~~

[Publish VSIX](https://github.com/lartpang/vscode-retex-workshop/actions/workflows/release.yml) 只接受指向 `main` 历史中提交的正式版本标签 `vX.Y.Z`。工作流在 macOS 上运行单元测试，打包并确认 VSIX 没有指定目标平台。Windows 和 Linux 运行 `node --test test/platform.test.js`，检查程序查找、进程启动和构建路径。通过后创建 GitHub Release，附上 `retex-workshop.vsix` 和 `SHA256SUMS.txt`。在同一目录下载两个文件后，可用 `shasum -a 256 -c SHA256SUMS.txt` 检查文件完整性。

如需补发已有标签，在 Actions 中选择 **Publish VSIX → Run workflow**，选择 `main` 并填写标签名。工作流从该标签构建，不移动标签，也不覆盖已有 Release。真实引擎与 VS Code 集成测试仍在本机单独运行，现有编辑器测试脚本默认使用 macOS 应用目录。

## 发布到 VS Code Marketplace

推送标签仅触发 GitHub Release。首次上架可登录 [Marketplace 管理后台](https://marketplace.visualstudio.com/manage)，选择发布者 `lartpang`，通过 **New extension → Visual Studio Code** 上传该版本 Release 的通用 VSIX。已上传的版本无需重复运行发布任务。

也可以通过 [Trusted Publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) 授权 GitHub Actions，无需保存长期令牌。

1. 在发布者管理后台创建 Trusted Publishing 策略。Repository owner 填 `lartpang`，Repository 填 `vscode-retex-workshop`，Workflow 填 `marketplace.yml`，Environment 留空。
2. 打开 [Publish to VS Code Marketplace](https://github.com/lartpang/vscode-retex-workshop/actions/workflows/marketplace.yml)，点击 **Run workflow**，选择 `main` 并输入已发布的标签名，例如 `v0.5.2`。
3. 任务下载该版本的通用 VSIX 和校验文件，核对 SHA-256、发布者、版本、目标平台及源码，再用 OIDC 发布同一份 VSIX。发布后在管理后台检查验证状态。
