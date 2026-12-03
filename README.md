# THE BOEING 737 STATION

Offline pilot web app (PWA) for the Boeing 737-800 NG:

- **FCTM study guide**: 8 chapters of study notes and key numbers, with a check quiz after each chapter.
- **Extend buttons**: open the full FCTM text at the matching section.
- **QRH quick entry**: normal and non-normal checklists. Tap an action when it's done and it turns green, with progress, reset and a "checklist complete" message.
- **Library**: FCTM, FCOM, AFM, MMEL and W&B, with search across all of them and a Text or Original-layout view.
- **Offline**: once installed and loaded, everything works in airplane mode.

## Manuals are encrypted
The Boeing manuals are proprietary, so they are stored only as an encrypted file, `pack.enc` (AES-256-GCM). Nobody can read it without the crew password. On first use, enter the password under **Data pack**. The app decrypts the manuals, saves them on the device and works offline. Share the password privately with trainees, never in this repo.

## Install on iPhone
1. Open the GitHub Pages link in **Safari**, then tap **Share → Add to Home Screen**.
2. Open the app and enter the **crew password** (☰ → Data pack → Unlock manuals).
3. Check the top badge shows **✓ Offline ready**.

## Updating the app
Bump `VERSION` in `sw.js` after any change. Installed copies then show an **Update** prompt.
