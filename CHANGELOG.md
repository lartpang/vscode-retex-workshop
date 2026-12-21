# Changelog

## 0.5.0

First public release for macOS on Apple Silicon. Requires VS Code 1.100.0 or later.

- Switch between ReTeX Auto, two ReTeX compatibility modes and four native TeX Live modes from the status bar.
- Build multi-file projects and resolve cross-document references with xr and xr-hyper.
- Preview PDFs with SyncTeX, navigate sections, complete citations and format LaTeX with latexindent.
- Export HTML to a dedicated publication folder.
- Keep ReTeX offline by default and request approval before native latexmk executes project configuration.

The extension uses locally installed tools. It does not install a TeX engine. Users of the local preview should disable the old extension and update the default formatter to `lartpang.retex-workshop`.
