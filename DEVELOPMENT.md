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

[Publish VSIX](https://github.com/lartpang/vscode-retex-workshop/actions/workflows/release.yml) 只接受指向 `main` 历史中提交的正式版本标签 `vX.Y.Z`。工作流在 macOS 上运行单元测试，打包并检查 darwin-arm64 VSIX，再由独立任务创建 GitHub Release，附上插件和 `SHA256SUMS.txt`。在同一目录下载两个文件后，可用 `shasum -a 256 -c SHA256SUMS.txt` 检查文件完整性。

如需补发已有标签，在 Actions 中选择 **Publish VSIX → Run workflow**，选择 `main` 并填写标签名。工作流从该标签构建，不移动标签，也不覆盖已有 Release。发布只使用 GitHub 为当前任务提供的令牌。真实引擎与 VS Code 集成测试仍在本机单独运行。此流程不发布到 VS Code Marketplace。
