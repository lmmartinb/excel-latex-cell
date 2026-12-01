# LaTeX Cell

An Excel add-in to write LaTeX formulas **inside cells**, with a visual editor and a live preview.

Many tools import questions, exercises or product data from a spreadsheet and expect the formulas as LaTeX text in the cell, for example `Speed: $\frac{1}{2}mv^2$`. Excel's own equation editor and the add-ins in AppSource insert images or floating objects instead. LaTeX Cell keeps the formula as plain text in the cell, so any importer can read it.

[Leer en español](README.es.md)

## Features

- Visual formula editor ([MathLive](https://mathlive.io)) with an on-screen math keyboard.
- **Insert into cell** adds the formula at the end of the selected cell.
- Preview of the selected cell with every formula rendered.
- List of the formulas in the cell: edit or remove each one.
- Invalid LaTeX and unclosed formulas are flagged before you import the file.
- Configurable delimiter, saved in the workbook: `$ … $` (default), `$$ … $$`, `\( … \)` or no delimiter (the whole cell is one formula).
- English and Spanish, following the Office language.

## Install

You need Excel with a Microsoft 365 subscription (Windows, Mac or Excel on the web).

### One user (sideload)

1. Download [`manifest.xml`](https://latex-cell.lmmartinb.dev/manifest.xml).
2. Excel on the web: **Home › Add-ins › More add-ins › My add-ins › Upload my add-in**, and select the file.
   Excel for Windows or Mac: follow [Sideload Office Add-ins](https://learn.microsoft.com/office/dev/add-ins/testing/test-debug-office-add-ins#sideload-an-office-add-in-for-testing).
3. Open it from **Home › LaTeX formulas**.

### A whole organisation

A Microsoft 365 administrator uploads `manifest.xml` in the [Microsoft 365 admin center › Integrated apps](https://learn.microsoft.com/microsoft-365/admin/manage/manage-deployment-of-add-ins) and assigns it to users or groups.

## Privacy

The add-in only reads and writes the selected cell and renders formulas in your browser. It sends no data anywhere and stores only the chosen delimiter in the workbook. See [PRIVACY.md](PRIVACY.md).

## Development

```bash
npm install
npm run certs        # trust the local HTTPS certificate once
npm run dev          # https://localhost:3000
npm test
npm run build
npm run validate     # validate manifest.xml with Microsoft's tool
```

Sideload `manifest.dev.xml` to use the local server.

The add-in is served from GitHub Pages by the `Test and deploy` workflow on every push to `main`.

### Releasing a new version

Excel caches the task pane. On every release, bump the same version in `package.json` and in both manifests: `<Version>X.Y.Z.0</Version>` and `taskpane.html?v=X.Y.Z`. A test fails if they do not match. Users who sideloaded the add-in upload the new `manifest.xml` again; a central deployment picks it up from the admin center.

## License

[MIT](LICENSE) © Luis Miguel Martín Bardanca
