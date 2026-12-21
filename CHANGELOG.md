# Changelog

## 0.5.4

- Fix ReTeX compatibility builds that treated BibTeX warnings as errors and rejected valid PDFs. Warnings now respect the Problems filters and point to the correct bibliography line.
- Distinguish missing executables, permission errors and version check timeouts. When macOS may have blocked a ReTeX download, review Apple’s guidance and retry the same file without changing its security attributes.
- On Windows, report a selected directory correctly even if a similarly named executable exists beside it.

## 0.5.2

- Install one universal VSIX on Windows, macOS and Linux. The extension uses the ReTeX or TeX Live tools installed on your system.
- Look up Windows executables by name and ignore relative or empty PATH entries when running tools.
- Apply the selected shell escape policy to native builds and the socket and safer settings to native LuaLaTeX.
- Mask sensitive command arguments and local paths in build logs, diagnostics and notifications.
- Fix formatting with commas or plus signs in YAML paths and reverse SyncTeX navigation in workspaces opened through a directory alias.
- Add a separate Marketplace publishing workflow that verifies and reuses the GitHub Release package.

## 0.5.1

- Use English for all 28 commands, 66 settings, status bar controls, PDF preview controls and extension messages in every VS Code display language.
- Fix **ReTeX: Settings** so it opens the installed extension’s settings instead of searching for the old development ID.
- Introduce a hand-drawn extension icon and shorter English and Simplified Chinese guides covering portable ReTeX binaries and offline packages.
- Build and verify tagged VSIX packages with GitHub Actions and publish a SHA-256 checksum alongside each release.

Existing settings, command IDs and keyboard shortcuts still work. No configuration changes are required.

## 0.5.0

First public release for macOS on Apple Silicon. Requires VS Code 1.100.0 or later.

- Switch between ReTeX Auto, two ReTeX compatibility modes and four native TeX Live modes from the status bar.
- Build multi-file projects and resolve cross-document references with xr and xr-hyper.
- Preview PDFs with SyncTeX, navigate sections, complete citations and format LaTeX with latexindent.
- Export HTML to a dedicated publication folder.
- Keep ReTeX offline by default and request approval before native latexmk executes project configuration.

The extension uses locally installed tools. It does not install a TeX engine. Users of the local preview should disable the old extension and update the default formatter to `lartpang.retex-workshop`.
