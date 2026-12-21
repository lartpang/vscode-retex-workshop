// Only the PDF preview assets are packaged. Compilers are external tools.
const fs = require('node:fs')
fs.mkdirSync('vendor', { recursive: true })
fs.copyFileSync('node_modules/pdfjs-dist/LICENSE', 'vendor/pdfjs-LICENSE')
for (const module of ['pdf.min.mjs', 'pdf.worker.min.mjs']) {
  fs.copyFileSync('node_modules/pdfjs-dist/build/' + module, 'vendor/' + module)
}
