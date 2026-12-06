# Development guide

How the repository is made, how to run it, and how to change it. The rules that every change follows are in [RULES.md](../RULES.md); what the shared code offers is in the [reference](reference.md).

## Features of the main website

- A directory of projects in a grid or a list (a project with `listed: false` is not in it, such as Kancamu itself: it is the brand area at the left of the header, a button that closes the open tab and the open page and goes back to this directory, and `home` in `data.js` is its id; its entry stays in `projects` because the preview card, the sprite of the icons, and the search engines read it), with a list of pinned projects above it (the menu of a card has Pin and Unpin; the pins are kept in this browser, in `pins.settings`), with search, tag, alternative (a project that replaces another product) and publisher filters, and A-Z or Z-A order.
- Tabs: a project opens inside the page, and you can copy its link or open it in a new window.
- The filters are kept in the URL, so a filtered view can be shared.
- Every app keeps what is on its screen (the folder, the tab, the search, the language, the lesson, the chat) in its address, so a reload shows the same. In a tab of the directory, the address of the directory keeps it for the app.
- Dark and light themes. The chosen theme and language are remembered by the browser. A change in one app is followed live by all the others, muOS included.
- Three languages: English, 简体中文, and العربية (right to left).
- Two pages, About and Terms and conditions, and a link to support Kancamu (Saweria, the address is in data.js, "support"), with their buttons in the footer of the main website. Their texts are in the main data.js ("pages"), in the three languages, and the page that is open is in the address (?page=terms). A page without `landing` is drawn as a document: a title, the date of the last change when it has `updated`, and the sections numbered 01, 02, and so on, each with its heading, its text, and its links as buttons; one column on a narrow screen.
- Every app has Open Graph tags and its own preview image, so a link to it looks right where it is shared.
- A splash screen: when the main website opens, a layer with the logo, the name, and three images (they slide every few seconds, in order) shows until a click or a key; it can be turned off in the Appearance page of the account app.
- Effects, set in the Appearance page of the account app and shared by every app (except muOS and ArtCraft): today a noise (a fine grain over the page, with an amount and an option to make it move), a pattern (a faint grid, dots, squares, lines, diagonal lines, or crosses over the page, with an amount and a size) a monochrome (the colour taken out, with an amount), and a crosshair (a horizontal and a vertical dashed line that follow the mouse, and a trail that is a line along the path of the mouse while the left button is held for a moment (a click leaves none; it fades away), the keys W, A, S, and D to move the crosshair, and the key E to click with it, a white dot in place of the cursor (a little bigger over what can be clicked), with the coordinates of the pointer next to them, off by default). An effect is only a layer over the page: a div of its own in the body, which takes no click and changes no element of the page (no style or attribute on any other element), and the noise stays still when the device asks for less motion.

## Folder structure

```
README.md        The front page of the repository on GitHub
docs/            The guides: this one, the reference of the shared code, and the list of the projects
index.html       Page skeleton
layout.css       Layout and styles specific to this page
app.js        Logic: list rendering, filters, tabs, language, theme
data.js        All data: projects, tags, languages, and interface text
assets/          Shared assets, in folders
  css/           The styles
    shared.css       One file, in parts: style (fonts, colour tokens, reset, input and select), components (icons, buttons, the search box, the alert, the card, the chat parts and the rest, shown in Kitmu), and page (the header, the footer, the main, and the sidebar with its drawer, only for a body with the class page)
  js/            The scripts (ES modules)
    shared.js        One file, in parts: icons (a variable --icon-<name> for each icon), theme (the saved theme and the effects of the Appearance page, before the page shows), cleanup (what older versions left in the browser), url (urlState.get, urlState.set), i18n (the language), popup (popups.ask, popups.tell, popups.toast), components (the helpers and the tags kit-*: element, icon, formatSize, menu, popover, calendar, dataTable, questionnaire, kit-alert, kit-card, kit-header, and more), autocomplete, account (the shared GitHub sign-in), transfer (files dragged out of an app), settings (the settings of every app), and storage (the shared data storage: one private repository <id>-data)
  data/          What the scripts read
    data.js      One file, a named export for each part: brand (the id, the name, and the highlighted word, the one place they are written; texts say {brand} and {highlight}), popup (the texts of the buttons of the popups), kit (the texts of the tags kit-*), appearance (the Appearance page of the account app: the splash screen and the effects), auth (the sign-in with GitHub: the account app, the client id, the scope, and the address of the Worker), drive (the app whose folder holds the drive of the storage), and cleanup (the keys, databases, and caches that older versions left in the browser and that are deleted)
  fonts/         Inter (woff2), used by every app, and JetBrains Mono (woff2), used by muOS
  images/        The images that are content of the site (the splash screen): WebP, compressed, with the original beside each as <name>_raw; splash.webp and icons.png are the sprites (see scripts/sprites.mjs), the single files stay
  icons/         icons.js: every SVG icon of the apps, in one file (universal names); shared.js makes a variable --icon-<name> of each
favicon.png      Site icon
scripts/  What makes the project, and below it the tools of the apps (each in the folder `tools` of its app): scripts/og-cards.mjs makes the preview.png of the main website and of every app from their cards (node scripts/og-cards.mjs); the cards are shown all at once in the section Previews of Assetmu, where each can be saved as an image; the tool of a web app is in the folder `tools` of that app (`muai/tools` is muai tools, which lets muAI work with the files of one folder of your PC; `steamu/tools` is steamu tools, which gives Steamu the data of the Steam store; `guyonmu/tools` is the server of Guyonmu; `youmu/tools` is the sign-in worker), and the command that installs Toolsmu is the script `toolsmu/run.ps1` on Windows and `toolsmu/run.sh` on macOS and Linux: Toolsmu installs and starts the other tools, and the apps connect by themselves (see their READMEs); `.github/workflows/release.yml` builds toolsmu, steamu, and muai for every system; scripts/sprites.mjs makes the sprites (the images of the splash screen in one square file, assets/images/splash.webp, and the icons of all the apps (16 px for the pixel icons, at most 48 px for the others) in one, assets/images/icons.webp; node scripts/sprites.mjs); scripts/seo.mjs makes sitemap.xml, robots.txt, and the title, the canonical address, the structured data, and the noscript text of every page (node scripts/seo.mjs); scripts/repo-card.mjs makes the image of the repository for social networks (.github/social-preview.png, 1280x640; node scripts/repo-card.mjs); extmu/ is the browser extension Extmu, which records the network activity of a tab and saves it as HAR, JSON, or CSV (see its README; scripts/extmu-sync.mjs copies the shared look into it); toolsmu/ is Toolsmu, the program that installs and runs the tools of Kancamu, with the command `mu` (see its README); scripts/camu-pixel-pets.mjs draws the pixel sprites and the preset Pixel pets of Camu (node scripts/camu-pixel-pets.mjs); scripts/prepare.mjs makes everything before a commit: it checks, makes the sprites, the cards, and the files for the search engines, and builds the programs (see Before a commit); the sign-in with GitHub (a Cloudflare Worker that keeps the client secret a static site cannot keep, `youmu/tools/`) and the server of Guyonmu (a Cloudflare Worker with a D1 database, `guyonmu/tools/`) are the tools of their apps (see their READMEs)
preview.png      Open Graph image (1200x630): the card of the main website, which is its splash screen (node scripts/og-cards.mjs kancamu), made again when the splash changes, with the number after ?v= raised in the og:image of index.html
RULES.md         Project rules
assetmu/         Assetmu: shows every asset (colours, icons, fonts, sizes, files) and the colour and icon of each app
kitmu/          Kitmu: the UI kit (templates of assets/css/shared.css, helpers and popups of assets/js/shared.js)
speechmu/       Speech to text (Transformers.js, Whisper; a file or the microphone; saved as text or SRT subtitles) and text to speech (MMS voices that download once, and the voices of the device; saved as WAV); nothing is uploaded
camu/           The camera in the browser (getUserMedia and MediaRecorder; nothing is uploaded): photos and videos with a timer, a mirror, a grid, and the choice of the camera, the resolution, the aspect ratio, and the microphone, with effects, gestures, a smile, and a scanner (pipeline.js), the controls of the camera (controls.js), burst, strip, and time-lapse (compose.js), the shots and the presets kept in IndexedDB (store.js), and the presets (preset.js, presets/, see presets/README.md); the shots of the session are downloaded or saved to the Drive
hashmu/         Hashing and cryptography in the browser (the Web Crypto API; nothing is uploaded): hashes of a text or a file, HMAC, encrypting a text, random passwords and keys, and Base64, Hex, and URL encoding; what the user types in a field is never in the address
searchmu/       The advanced search of Google: the fields make a query and the filters of Google, and its results are shown in a frame (what the user types in a field is never in the address)
homu/           A start page for the browser: the clock and the date, a search box in the middle (it searches the web with the engine that is chosen in the settings, or opens an address that is typed), and the bookmarks of the user in groups under it, which the box also filters
youmu/       The account app, shown in a dialog by every other app; the query string picks the page: ?page=login, ?page=profile, ?page=settings&app=<app>. All settings of all apps (language, theme, and the settings, models, and data of each app) are set here
artcraft/        The eight ArtCraft apps (downloaded by update.ps1)
drivemu/         File storage on GitHub
gallemu/        Gallery of the images and videos of the Drive (reads the Drive, read only)
guyonmu/        Social app of short posts, with images (when R2 is on), edits, quotes, pinned posts, an Explore page (who to follow and trending tags), a banner of new posts, endless scrolling, drafts, profile tabs (posts, replies, likes), lists of followers, replies, likes, reposts, saved posts, links to share, notifications, blocks, mutes, and reports for the moderators (the posts, likes, reposts, saves, and follows are on the server of guyonmu/tools, signed in with the GitHub account of the account app; opens on the timeline, the address keeps ?tab, ?user, ?post, ?q)
spotimu/        Music player for the audio files of the Drive (reads the Drive, read only)
toolsmu/          The page of Toolsmu (the status of the program, its tools, and the native apps that it installs and opens, asked of Toolsmu on 127.0.0.1:8192), and toolsmu/tools, the program itself
steamu/         The search of the Steam store (reads it through steamu tools, a program on the computer; nothing is kept but the country of the prices and the number of results)
whatsmu/        WhatsApp in the browser (links the account through whatsmu tools, a program on the computer; the session and the chats are kept only in kancamu/whatsmu of the home folder)
itchmu/         The games of itch.io (reads them through itchmu tools, a program on the computer; nothing is kept but the choice to ask before a game runs)
getmu/          The download manager (downloads through getmu tools, a program on the computer; the queue and the folder are kept only in kancamu/getmu of the home folder)
fontmu/         The search of free fonts (reads the list of Fontsource and the files of the fonts that are shown from jsDelivr; nothing is kept but the size and the text of the sample)
notemu/         The notepad with tabs (the tabs and their text are kept in the browser, in IndexedDB; files are opened and saved with the picker of the system when the browser has it)
calcmu/         The calculator (the keys, the modes, the functions, and the constants are in data.js; evaluate.js reads an expression with a parser of its own; the history is kept in the browser, in localStorage)
codemu/         The code editor (Monaco from jsDelivr; the open files and the folder handle are kept in the browser, in IndexedDB; files and folders are opened and saved with the File System Access API)
mujs/           JavaScript lessons (units, lessons and tests are in data.js; the code runs in a sandboxed frame, sandbox.js; the progress is in the mujs folder)
lingomu/        Language lessons (courses, units and lessons are in data.js; the progress is in the lingomu folder)
studiomu/       Images and videos in the browser (nothing is uploaded), four tools in a sidebar: convert (an image to PNG, JPEG, WebP, GIF, BMP, ICO, or PDF; a video to MP4, WebM, GIF, MP3, M4A, WAV, Opus, or one frame as an image; an animated GIF to MP4 or WebM; an audio file to MP3, M4A, WAV, or Opus; encoders in convert.js), compress (an image is made again as WebP, JPEG, or PNG at the quality and the size that the user chooses, and the result is seen at once; a video is made again with WebCodecs and written as MP4 (H.264) or WebM (VP9), with its audio, at the quality, resolution, and frame rate that the user chooses), remove the background (RMBG 1.4, BiRefNet lite, MODNet) and upscale (Swin2SR, x2 and x4, a tile at a time); images and videos (frame by frame, saved as WebM, MP4, GIF or a ZIP of PNG frames; a removed background is transparent, white, black or any colour); can take a file from the Drive and save the result to it; every tool has its own model, chosen in the page or in the account app
picmu/          Only a page that sends the visitor to studiomu/ (the old address of Studiomu, which was called Picmu); it can be deleted when nobody uses the old address
transmu/        Translator in the browser (Transformers.js; Opus-MT, NLLB-200 or M2M100, chosen in a select; nothing is uploaded); Opus-MT uses English as the bridge between two other languages
muai/            AI in the browser, or through an OpenAI-compatible API; the key of the API and the token of muai tools stay in this browser (localStorage), never in the synced settings
muos/            Desktop in the browser
CNAME            The kancamu.site domain for GitHub Pages
```

Each project is a plain folder with its own `index.html`. Its link in `data.js` is a relative path.

Styles are split in two. `assets/css/shared.css` is loaded by every app except muOS and holds fonts, colour and theme tokens, the reset, and the basics of `input` and `select`. Each app then loads its own `layout.css` (`layout.css`, `drivemu/layout.css`, `muai/layout.css`) for its layout and specific components. Load order: `assets/css/shared.css` first, then `layout.css`.

Colours have two layers in `assets/css/shared.css`. The first is a palette of six colours named after the colour itself: `--black` and `--white` for backgrounds and text, and `--red`, `--yellow`, `--blue`, and `--green` for highlights; there is no gray in the palette. The second is roles (`--bg`, `--bg-1`, `--border`, `--fg`, `--danger`, `--ok`, ...), which are derived from the palette with `color-mix` and change between the dark and light theme. Each theme has two grays, mixes of white and black: `--neutral` for secondary text, and `--neutral-soft` for lines and the second background. Components use role names, or colour names for colours that never change.

In `data.js`, a project's highlight colour (`"color"`) is a palette name such as `"blue"` for projects made here. Projects from other publishers (ArtCraft, TraceDraw) may keep their own colour as hex, for example `"#a78bfa"`.
The tag `installable` (blue) is on the projects that can be installed on the computer (the native apps of ArtCraft, with the download button).
The tag `beta` (red) is on the projects that are not mature yet: what is new, or what has not been tried enough in real conditions (today Steamu, Whatsmu, Camu, and Guyonmu); it is taken away when the project is ready.
A tag can have a colour in `tagColors` of `data.js` (a palette name, such as `"blue"`): its filter button and its tags take it, and no CSS names a tag.

Every app has four basic files: `index.html`, `layout.css`, `app.js`, and `data.js`. The main site, Drivemu, and muAI each keep them in their own folder. They all load `assets/css/shared.css` and `assets/js/shared.js` before their own files, and `data.js` is the data of the app (`export default {...}`, which `app.js` imports).

Every app supports English, Chinese, and Arabic (right to left). All its texts live in its own `data.js` (`ui`, one entry per language) and are marked in the HTML with `data-i18n`, `data-i18n-html`, `data-i18n-title`, `data-i18n-placeholder`, or `data-i18n-label`. A `<select class="language">` lets the user choose, and the choice is kept under the same key (`lang`) for every app. CSS uses logical properties (`inline-start`, `inline-end`) so the layout flips for Arabic. muOS has its own language files, and ArtCraft is a third-party app.

Icons live in one place, `assets/icons/`, and are used as CSS masks so their colour follows the text. File names are universal (`close`, `plus`, `trash`), not specific to a project. Only muOS has icons of its own.

## Browser extension (Extmu)

`Extmu` records the network activity of a tab and saves it as HAR (the file that the DevTools of every browser open), JSON, or CSV. It is a Manifest V3 extension for Chrome, Edge, Brave, and the other Chromium browsers, in `extmu/tools/` (see its README): open `chrome://extensions`, turn on Developer mode, press Load unpacked, and choose that folder. Nothing leaves the browser.

## Toolsmu (the command `mu`)

Toolsmu installs, updates, and runs the tools of Kancamu from a terminal, with the command `mu`, (the native ArtCraft apps). It is a Rust program in `toolsmu/tools/` (see its README). Without `setup` it is not kept on the computer: one command downloads it, runs it with what you ask, and removes it (Windows in PowerShell; on macOS and Linux the same with `curl -fsSL https://kancamu.site/toolsmu/run.sh | sh -s -- <words>`):

```powershell
& ([scriptblock]::Create((irm https://kancamu.site/toolsmu/run.ps1))) list
```

After the command go the words of Toolsmu: `list`, `install <tool>`, `update`, `run <tool>`, `web [app]` (opens the website of Kancamu in the browser), and more (`help`). `setup` keeps Toolsmu running in the background, starts it with the system, and puts it in the PATH of your user, so that a new terminal understands `mu status` (see the next section). What Toolsmu installs, and its state, are kept in `C:\Users\<you>\kancamu\toolsmu`.

## Steamu tools, whatsmu tools, itchmu tools, getmu tools, and muai tools

A web page cannot read the Steam store by itself, nor write the files of your computer, so Steamu, Whatsmu, Itchmu, Getmu, and muAI ask small Rust programs on the computer: `steamu/tools/`, `whatsmu/tools/`, `itchmu/tools/`, `getmu/tools/`, and `muai/tools/` (see their READMEs). You install no program by hand: install Toolsmu once and it does the rest (Windows in PowerShell, macOS and Linux in a terminal):

```powershell
irm https://kancamu.site/toolsmu/run.ps1 | iex
```

```sh
curl -fsSL https://kancamu.site/toolsmu/run.sh | sh
```

Toolsmu starts with the system and runs in the background, on `127.0.0.1:8192`. The first time an app needs a tool, Toolsmu installs it, starts it, and passes the request; a tool that is not used for ten minutes is stopped. The apps find Toolsmu by themselves and, while it is not there, offer a button that opens a popup with this command; on the main website the button is in the header, left of the language select, and it disappears once Toolsmu is installed.

## Before a commit

```
node scripts/prepare.mjs
```

It makes everything that has to be made before a change is committed and pushed, in this order, and stops at the first thing that is wrong:

1. `check`: every script has no syntax error, and every `data.js` reads.
2. `secrets`: no file that would be committed is a secret (a key, a `.dev.vars`, a token, a private key).
3. `seo`: `sitemap.xml`, `robots.txt`, and what the search engines read in the pages.
4. `sprites`: the sprite of the icons (`assets/images/icons.webp`) and its cells in `data.js`, and the sprite of the splash screen (`assets/images/splash.webp`) when the originals (`assets/images/*_raw.*`, which are not in git) are on this computer. It says for each file whether it is the same as in the last commit.
5. `previews`: the preview card of each app whose files changed, the card of the website (`preview.png`), and the image of the repository (`.github/social-preview.png`). When a card is different from the one of the last commit, the number after `?v=` in its `og:image` is raised once (so a second run does not raise it again). `--all` makes the card of every app.
6. `mu`: tests the command line Toolsmu, builds it, and writes it, its SHA-256, and `latest.txt` in `toolsmu/tools/` (the program is kept when nothing in it changed; `--force` builds it again; a new version is made by raising `version` in `Cargo.toml`).
7. `steamu`: tests steamu tools, builds it, and writes it, its SHA-256, and `latest.txt` in `steamu/tools/` (the program is kept when nothing in it changed; `--force` builds it again; a new version is made by raising `version` in `Cargo.toml`).
8. `whatsmu`: tests whatsmu tools, builds it, and writes it, its SHA-256, and `latest.txt` in `whatsmu/tools/` (the program is kept when nothing in it changed; `--force` builds it again; a new version is made by raising `version` in `Cargo.toml`).
9. `itchmu`: tests itchmu tools, builds it, and writes it, its SHA-256, and `latest.txt` in `itchmu/tools/` (the program is kept when nothing in it changed; `--force` builds it again; a new version is made by raising `version` in `Cargo.toml`).
10. `getmu`: tests getmu tools, builds it, and writes it, its SHA-256, and `latest.txt` in `getmu/tools/` (the program is kept when nothing in it changed; `--force` builds it again; a new version is made by raising `version` in `Cargo.toml`).
11. `report`: what changed, and a warning for a file bigger than 20 MB.

`--only=a,b` and `--skip=a,b` choose steps, and `--list` shows them. Steps 4 and 5 need Chrome (the variable `CHROME` when it is not at its usual place), and steps 6, 7, and 8 need Rust with the MSVC toolchain on Windows. It does not commit and does not push: the person does, when the report is right. The only workflow left is the one of muai tools, which needs one machine for each system.

## Files that are never committed

`.gitignore` keeps these out, and a new kind of secret is added to it in the same change:

- `.dev.vars`, `.env`, `.env.*`, `*.secret`: the client secret of the sign-in (`youmu/tools/.dev.vars`), the session secret of Guyonmu (`guyonmu/tools/.dev.vars`), and any other secret.
- `*.pem`, `*.key`, `*.pfx`, `*.p12`, `*.keystore`, `*.jks`: keys and certificates.
- `node_modules/`, `target/`, `.wrangler/`: what is built or kept by a tool.
- `assets/images/*_raw.*`: the originals of the images of the splash.
- `muos/_references/`, `.claude/`, `.vscode/`, `.idea/`, logs, and the files of the operating system.

Before the first push of a new folder, look at `git status` and at `git ls-files --others --exclude-standard`, and check a suspect file with `git check-ignore -v <file>`.

## Running

Nothing needs to be built. Serve this folder with a static web server and open it in the browser.

```powershell
npx http-server . -p 5173 -c-1
```

Avoid servers that remove `index.html` from addresses, such as `npx serve` with its defaults: a page like `muos/apps/store/index.html` is then opened as `muos/apps/store`, and its relative files are looked up in the wrong folder.

Opening `index.html` straight from disk does not work, because `data.js` is loaded with `fetch`.

## Updating ArtCraft

`artcraft/update.ps1` downloads the latest web build (`<app>-web-<version>.zip`) of each ArtCraft app from its GitHub release, checks the SHA-256 against the release's `SHA256SUMS.txt`, and unpacks it into `artcraft/<app>/`, replacing the whole folder. `artcraft/data.json` is the only data file: for each app (WordCraft, GridCraft, DeckCraft, FilmCraft, EffectCraft, PhotoCraft, VectorCraft, PdfCraft) it holds the `storytold` repository and the installed release, so an app that is up to date is not downloaded again. It is plain PowerShell (Windows PowerShell 5.1, built into Windows, or PowerShell 7) and needs nothing installed.

```powershell
powershell -ExecutionPolicy Bypass -File artcraft\update.ps1 -Check
powershell -ExecutionPolicy Bypass -File artcraft\update.ps1
powershell -ExecutionPolicy Bypass -File artcraft\update.ps1 -Only photocraft,deckcraft -Force
```

`-ExecutionPolicy Bypass` applies to that one run only; it does not change the policy of the computer. The script does not touch `data.js`: a new app needs an entry in `artcraft/data.json` and its own entry in the site's `data.js` (see "Adding a project"). The zips carry no icon, so the script keeps the folder's `icon-256.png` or takes the app icon from the repository.

The eight apps add up to about 425 MB. GitHub refuses files over 100 MB, and the biggest wasm file (VectorCraft) is 97 MB, so check the sizes after an update.

## Adding a project

Everything in the list comes from `data.js`. Add one object to `projects`:

```json
{
  "id": "example",
  "name": { "en-US": "Example" },
  "description": {
    "en-US": "A short description.",
    "zh-CN": "简短描述。",
    "ar-SA": "وصف قصير."
  },
  "highlight": { "en-US": "ex" },
  "publisher": "{brand}",
  "url": "example/",
  "icon": "example/favicon.png",
  "color": "blue",
  "tags": ["tools"],
  "alternatives": ["Microsoft Word", "Google Docs"]
}
```

- `id` is unique and used in the URL.
- `name` and `description` are written per language. A missing language falls back to `en-US`.
- `highlight` is the part of the name shown in bold on the card, for example `mu` in "muOS".
- `color` is a palette name (`red`, `yellow`, `blue`, or `green`), or a hex value for a project from another publisher.
- `tags` must use keys that exist under `tags` in `data.js`: `ai`, `tools`, `productivity`, `system`, `office`, `design`, `video`, `creative`, `directory`, `storage`.
- `source` (only for a project of another maker) is the address of its source on GitHub: it is the "Source on GitHub" item in the menu of the three dots of its card. The projects of Kancamu have none.
- `native` (only for a project that has a native app, such as the ArtCraft apps) is its id in Toolsmu: the card then has a button with only the download icon, at the left of the three dots, that asks Toolsmu to install the app (when it is not installed) and to open it, and only when Toolsmu does not answer opens a popup (the dialog of `popups.ask`, with `code`) with the commands of `nativeCommands` in `data.js` (a list of `{ command }`, where `{id}` is the `native` of the project: today one command, the one of Toolsmu that does `run <id>`, which opens the app when it is installed, and downloads and installs it first when it is not) to paste in PowerShell, and a button that copies them (the popup has only a line that says to copy and paste them into PowerShell, and the commands: what they do is explained in the README of Toolsmu, `toolsmu/tools/README.md`).
- `alternatives` lists the products the project is an alternative to (one or more, product names are not translated; `[]` for none). The directory has a filter for them, and the search also finds them.
- A page of `pages` in `data.js` that has `landing` (`project`: the id of a project whose icon, name, and description make the top of the page, and `features`: cards with an `icon`, a `title`, and a `text`, and `files`: a section with a `latest` whose first file is the one that the button of the top downloads) is drawn as a landing page: the top, the cards, the files, and then the `sections` of the page. Today it is the page Downloads.
- A project with `pinned: true` is pinned until the user pins or unpins something (after that the pins of the user are kept).
- New interface text and new tag names are written in all three languages.

## Hosting

The site is static and can be served by any static web server, at the root of a domain or under a sub-path, because every link is relative. Serve the whole folder.
