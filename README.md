# personal-website

This is Jackie Liu’s static personal website. Open `index.html` locally to preview it. The site needs no install, build, sign-in or server-side code.

## Billing queue preview

Open the Billing queue under Explore the tools, or use the #billing-demo fragment. This fictional exercise is entirely local. It uses no service, account, member details, live data or storage. Use Start batch, check the mock portal at invoice 35 and make a decision. You can hold the invoice for review. After resolving it, choose Try other outcome to switch the simulated result. Reset returns to the initial scene.

Use Tab to move between controls, Enter or Space to activate a button and the arrow keys to move between cases. The scene follows the device’s reduced motion preference. Reduce motion also lets you skip animations manually.

- `billing.css` styles the interactive example and its two color schemes.
- `billing.js` animates the inline SVG, controls the fictional outcomes and announces decisions to screen readers.

## GitHub Pages

1. Extract the ZIP. Copy its contents, including `.nojekyll`, into the root of a repository named `personal-website`. Keep `index.html` at the top level.
2. To publish, choose the branch containing these files and the root folder as the GitHub Pages source.
3. After deployment, check the day/night switch, interactive examples and both PDF downloads. All local links are relative, so the site also works in a project subdirectory.

## Source files

- `index.html` contains the page text, inline icons and the interactive skyline. The skyline inherits day and night colors from CSS. Its 1,668 windows are part of the artwork.
- `styles.css` controls typography, layout, color schemes and animation. The local WOFF fonts and their licenses are in `fonts/`.
- `script.js` handles New York time, the day/night controls, workflow examples and PDF saving.
- `images/` includes the favicon, paper texture, PDF previews and an editable daytime copy of the skyline. The live skyline is inline in `index.html`.
- The two PDF files are the originals linked by the site. For reliable downloading the page also embeds copies in the Download PDF links. When replacing a PDF, update the matching PDF file, embedded data, preview PNG and accessible text together.

## Before publishing

The contact section and PDF files contain personal contact information. The exported site has no access gate. Publish it only if you want visitors to be able to view and download these files.
