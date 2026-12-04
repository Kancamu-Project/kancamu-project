# Kancamu

One website that holds the directory of apps and tools. Most are made by Kancamu; some are from other makers (ArtCraft, TraceDraw), and those are only opened or linked, not made here. The main page lists all projects, and you can search, filter, and open them in tabs inside the same page. Each project has its own folder in the root, so everything is served from a single folder.

Plain HTML, CSS, and JavaScript. No framework, no build step, no special server.

## Features

- A directory of projects in a grid or a list (a project with `listed: false` is not in it, such as Kancamu itself: it is the brand area at the left of the header, a button that closes the open tab and the open page and goes back to this directory, and `home` in `data.js` is its id; its entry stays in `projects` because the preview card, the sprite of the icons, and the search engines read it), with a list of pinned projects above it (the menu of a card has Pin and Unpin; the pins are kept in this browser, in `pins.settings`), with search, tag, alternative (a project that replaces another product) and publisher filters, and A-Z or Z-A order.
- Tabs: a project opens inside the page, and you can copy its link or open it in a new window.
- The filters are kept in the URL, so a filtered view can be shared.
- Every app keeps what is on its screen (the folder, the tab, the search, the language, the lesson, the chat) in its address, so a reload shows the same. In a tab of the directory, the address of the directory keeps it for the app.
- Dark and light themes. The chosen theme and language are remembered by the browser. A change in one app is followed live by all the others, muOS included.
- Three languages: English, 简体中文, and العربية (right to left).
- Two pages, About and Terms and conditions, and a link to support Kancamu (Saweria, the address is in data.js, "support"), with their buttons in the footer of the main website. Their texts are in the main data.js ("pages"), in the three languages, and the page that is open is in the address (?page=terms). A page without `landing` is drawn as a document: a title, the date of the last change when it has `updated`, and the sections numbered 01, 02, and so on, each with its heading, its text, and its links as buttons; one column on a narrow screen.
- Every app has Open Graph tags and its own preview image, so a link to it looks right where it is shared.
- A splash screen: when the main website opens, a layer with the logo, the name, and three images (they slide every few seconds, in order) shows until a click or a key; it can be turned off in the Appearance page of the account app.
- Effects, set in the Appearance page of the account app and shared by every app (except muOS and ArtCraft): today a noise (a fine grain over the page, with an amount and an option to make it move) a monochrome (the colour taken out, with an amount), and a crosshair (a horizontal and a vertical dashed line that follow the mouse, and a trail that is a line along the path of the mouse while the left button is held for a moment (a click leaves none; it fades away), the keys W, A, S, and D to move the crosshair, and the key E to click with it, a white dot in place of the cursor (a little bigger over what can be clicked), with the coordinates of the pointer next to them, off by default). An effect is only a layer over the page: a div of its own in the body, which takes no click and changes no element of the page (no style or attribute on any other element), and the noise stays still when the device asks for less motion.

## Projects

| Project | What it is | Location |
|---|---|---|
| muOS | A complete desktop that runs in the browser | `muos/` |
| Drivemu | File storage that keeps its data in the user's own GitHub repository | `drivemu/` |
| Gallemu | A gallery of the images and videos in the user's Drive | `gallemu/` |
| Guyonmu | Short posts, replies, likes, and follows (the server is a Cloudflare Worker with a D1 database, `guyonmu/tools/`) | `guyonmu/` |
| Spotimu | A music player for the audio files in the user's Drive | `spotimu/` |
| Steamu | Searches the games of the Steam store with the filters of the store (the tags, the price, the number of players, the features, the controller, the accessibility, the Steam Deck, the system, and the language), sorts and lists them like the store, and opens a game with its trailers, screenshots, requirements, and reviews; the data comes from `steamu tools`, a small Rust program that runs on the computer | `steamu/` |
| Fontmu | Searches free fonts (the list of Fontsource: Google Fonts and others) by name, category, language, weight, style, variable, license, and source, with the counts of each filter, and shows each font with a sample text that the user types, in the size that the user chooses; a font opens in a sheet with all its weights and styles, its languages, and the code to use it (npm, CSS, and the file); the previews load only the files of the fonts that are on the screen | `fontmu/` |
| Notemu | A notepad like the one of Windows, with tabs: it opens and saves text files (with the picker of the system when the browser has it), keeps the tabs and their text until they are closed, finds and replaces (case, whole word, wrap around), goes to a line, inserts the date and time, wraps the lines, zooms (Ctrl and +, -, 0), and changes the line ending and the encoding of each file; the menus and the shortcuts are in data.js; the text of the tabs is kept only in the browser | `notemu/` |
| Codemu | A code editor with Monaco (the editor of Visual Studio Code, loaded from jsDelivr): tabs, autocomplete, hover, errors, and formatting for JavaScript, TypeScript, CSS, HTML, and JSON, the colouring of about 80 languages, find and replace, a command palette (F1), and a minimap; it opens files and whole folders (the explorer creates and deletes files and folders, and the search looks in every file of the folder), saves to the disk when the browser allows it, and keeps the open files and the folder until they are closed; its colours follow the theme of the site | `codemu/` |
| muJS | Lessons that teach JavaScript, with an editor that runs the code in a sandbox and checks it with tests; the progress is kept on the user's account | `mujs/` |
| Lingomu | Short lessons that teach the words of a language (hearts, XP, daily goal, streak); the progress is kept on the user's account | `lingomu/` |
| Studiomu | Removes the background of an image or a video, upscales it (x2 and x4) with models that run on the graphics card (WebGPU), compresses it (quality, format, size; the video with WebCodecs), and converts it between many formats (images, animated GIFs, videos, and audio); the tools are in its sidebar | `studiomu/` |
| Transmu | Translates text between eight languages with AI models that run in the browser (Opus-MT, NLLB-200, M2M100) | `transmu/` |
| Speechmu | Turns speech into text (Whisper: tiny, base, small) and text into speech (MMS voices and the voices of the device) with AI models that run in the browser; eight languages | `speechmu/` |
| Camu | Takes photos (JPEG, PNG, or WebP) and records videos with the camera of the device, with a timer, a mirror, a grid, the choice of the camera, of the resolution, and of the aspect ratio, and the sound of the microphone; styles (single photo, burst, photo strip, normal video, time-lapse), the format, bitrate, and frame rate of the video, the controls that the camera has (zoom, exposure, focus, white balance, torch), effects made by MediaPipe (blur, pixelate, or replace the background, face filters, a face mesh), hand gestures and a smile that take the photo, a scanner of QR codes and barcodes, and presets (files of effects that the user imports, with a preset like a pixel-sticker filter that comes with it); the shots are kept in the browser, and can be downloaded, saved to the Drive, copied, or shared; nothing is uploaded | `camu/` |
| Hashmu | Hashes a text or a file (MD5, SHA-1, SHA-256, SHA-384, SHA-512, and HMAC), encrypts a text with a passphrase (AES-256-GCM), makes passwords and keys, and encodes (Base64, Hex, URL); all in the browser | `hashmu/` |
| Searchmu | The advanced search of Google: fields for the words, the exact phrase, the words to leave out, a range of numbers, the language, the region, the last update, a site, a type of file, and usage rights; the results of Google show in a frame beside the fields | `searchmu/` |
| Homu | A start page for your browser: the language and the theme in its header, a clock, the date, and a greeting (each can be turned off, and the hours can be 12 or 24), a search box in the middle that searches the web with the engine of your choice (Google, DuckDuckGo, Bing, Brave, Baidu, or Yandex) or opens an address (press `/` to reach it from anywhere on the page; it keeps a history of your searches, which can be turned off or deleted in the settings, and offers it, and the names of your bookmarks, as you type), and your bookmarks under it, in groups (add, edit, delete, move earlier or later or drag them, and find them as you type). The bookmarks are kept in this browser; the settings of the app export them, import them (its own file, or the bookmarks that a browser exported as HTML, where each folder becomes a group), or delete them | `homu/` |
| Youmu | The sign-in, the profile, and the settings of every app | `youmu/` |
| Assetmu | Shows every asset of the apps: colours (they follow the theme), the colour and icon of each app, icons, fonts, sizes, and files | `assetmu/` |
| Kitmu | The UI kit of the apps: the templates, the helpers, and the popups, each with the code to copy and a way to try it | `kitmu/` |
| muAI | AI models that run directly in the browser, or an OpenAI-compatible API (OpenAI, OpenRouter, Ollama, LM Studio…) that works as an agent: with `muai tools` it plans a long task and does it step by step, listing, searching, reading, writing, and editing files in one folder of your PC | `muai/` |
| ArtCraft | Seven creative and productivity apps: DeckCraft, EffectCraft, FilmCraft, GridCraft, PhotoCraft, VectorCraft, WordCraft | `artcraft/<name>/` |

The directory also lists TraceDraw, an open source vector editor from another publisher. TraceDraw is an outside site, so it is only linked.

Offline: `sw.js` is a service worker (registered by `assets/js/shared.js`, only in a secure context: https or localhost). The first time a page opens, the page tells it which files it loaded, and it keeps them in the cache `offline.cache`; after that it tries the network first and answers from the cache when there is none, so the site and the desktop app (a window of the same site) open without internet after one visit. What needs a server (Guyonmu, the sign-in, installs, models downloaded from other hosts) still needs internet. Its settings are the `offline` object of `assets/data/data.js`.

## Folder structure

```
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
  images/        The images that are content of the site (the splash screen): WebP, compressed, with the original beside each as <name>_raw; splash.webp and icons.png are the sprites (see tools/scripts/sprites.mjs), the single files stay
  icons/         icons.js: every SVG icon of the apps, in one file (universal names); shared.js makes a variable --icon-<name> of each
favicon.png      Site icon
tools/    What helps to make the project: scripts/og-cards.mjs makes the preview.png of the main website and of every app from their cards (node tools/scripts/og-cards.mjs); the cards are shown all at once in the section Previews of Assetmu, where each can be saved as an image; the tool of a web app is in the folder `tools` of that app (`muai/tools` is muai tools, which lets muAI work with the files of one folder of your PC; `steamu/tools` is steamu tools, which gives Steamu the data of the Steam store; `guyonmu/tools` is the server of Guyonmu; `youmu/tools` is the sign-in worker), and the terminal script of a tool is the file `run` in the root of its project (`steamu/run.ps1`, `muai/run.ps1`, `muai/run.sh`, `tools/hubmu/run.ps1`): one command in a terminal downloads and runs the program, and the app connects by itself (see their READMEs); `.github/workflows/muai-release.yml` builds muai for every system; scripts/sprites.mjs makes the sprites (the images of the splash screen in one square file, assets/images/splash.webp, and the icons of all the apps (16 px for the pixel icons, at most 48 px for the others) in one, assets/images/icons.webp; node tools/scripts/sprites.mjs); scripts/seo.mjs makes sitemap.xml, robots.txt, and the title, the canonical address, the structured data, and the noscript text of every page (node tools/scripts/seo.mjs); scripts/repo-card.mjs makes the image of the repository for social networks (.github/social-preview.png, 1280x640; node tools/scripts/repo-card.mjs); extmu/ is the browser extension Extmu, which records the network activity of a tab and saves it as HAR, JSON, or CSV (see its README; scripts/extmu-sync.mjs copies the shared look into it); mu/ is the command line of Kancamu (install and update the tools from a terminal, see Command line (Hubmu)); desktop/ is the website in its own window (Tauri, Rust), which can install the native ArtCraft apps (see Desktop app); scripts/camu-pixel-pets.mjs draws the pixel sprites and the preset Pixel pets of Camu (node tools/scripts/camu-pixel-pets.mjs); scripts/prepare.mjs makes everything before a commit: it checks, makes the sprites, the cards, and the files for the search engines, and builds the desktop app (see Before a commit); the sign-in with GitHub (a Cloudflare Worker that keeps the client secret a static site cannot keep, `youmu/tools/`) and the server of Guyonmu (a Cloudflare Worker with a D1 database, `guyonmu/tools/`) are the tools of their apps (see their READMEs)
preview.png      Open Graph image (1200x630): the card of the main website, which is its splash screen (node tools/scripts/og-cards.mjs kancamu), made again when the splash changes, with the number after ?v= raised in the og:image of index.html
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
steamu/         The search of the Steam store (reads it through steamu tools, a program on the computer; nothing is kept but the country of the prices and the number of results)
fontmu/         The search of free fonts (reads the list of Fontsource and the files of the fonts that are shown from jsDelivr; nothing is kept but the size and the text of the sample)
notemu/         The notepad with tabs (the tabs and their text are kept in the browser, in IndexedDB; files are opened and saved with the picker of the system when the browser has it)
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
The tag `installable` (blue) is on the projects that can be installed on the computer (the native apps of ArtCraft, with the download button, and Kancamu Desktop).
The tag `beta` (red) is on the projects that are not mature yet: what is new, or what has not been tried enough in real conditions (today Steamu, Camu, and Guyonmu); it is taken away when the project is ready.
A tag can have a colour in `tagColors` of `data.js` (a palette name, such as `"blue"`): its filter button and its tags take it, and no CSS names a tag.

Every app has four basic files: `index.html`, `layout.css`, `app.js`, and `data.js`. The main site, Drivemu, and muAI each keep them in their own folder. They all load `assets/css/shared.css` and `assets/js/shared.js` before their own files, and `data.js` is the data of the app (`export default {...}`, which `app.js` imports).

Every app supports English, Chinese, and Arabic (right to left). All its texts live in its own `data.js` (`ui`, one entry per language) and are marked in the HTML with `data-i18n`, `data-i18n-html`, `data-i18n-title`, `data-i18n-placeholder`, or `data-i18n-label`. A `<select class="language">` lets the user choose, and the choice is kept under the same key (`lang`) for every app. CSS uses logical properties (`inline-start`, `inline-end`) so the layout flips for Arabic. muOS has its own language files, and ArtCraft is a third-party app.

Icons live in one place, `assets/icons/`, and are used as CSS masks so their colour follows the text. File names are universal (`close`, `plus`, `trash`), not specific to a project. Only muOS has icons of its own.

## Desktop app

`tools/desktop/` is a small Tauri app (Rust) that opens https://kancamu.site in a window. The website knows it runs there, and then the menu (the three dots) of an ArtCraft project also offers to install the native app, to update it, to open it, and to remove it. The window is only a window: everything else is the website.

```
cd tools/desktop
cargo run
```

On Windows it needs Rust with the MSVC toolchain (`rustup toolchain install stable-x86_64-pc-windows-msvc`) and the C++ build tools of Visual Studio; the window uses WebView2, which Windows 11 has. Installing native apps works on Windows only for now (the other systems answer that it is not supported).

- The list of downloads: the button with the list icon in the header opens the page Downloads (`?page=downloads`, one of the `pages` of `data.js`). A section of a page that has `latest` (the address of a `latest.txt`) shows the files of that file: the system (`downloadSystems`), the version, the size, the SHA-256, and a Download link. Today the page Downloads is only about Kancamu Desktop (the muAI helper is installed by muAI with its own command and is not listed), and it says "Not published yet" when a `latest.txt` cannot be read.
- The download: the card Kancamu Desktop in the list of projects (it has `page: "downloads"` and `pinned: true`): its Open button opens the page Downloads, a landing page whose button downloads the first file of the `latest.txt` of the desktop app. In the browser the file is saved by the browser itself; in the desktop app it goes through the list of downloads. When the file is not published yet, the page says so. Windows warns about a program that is not signed, so the page says what to choose.
- How the website knows: `desktop.available` (assets/js/shared.js, part desktop) is true when the window gives the page the global of Tauri. It is a test of what exists, never of the name of a browser, and it is false in every ordinary browser.
- What the website may ask: five commands (`native_status`, `native_install`, `native_cancel`, `native_open`, `native_remove`), and to listen to the events of the app, and only from the addresses in `tools/desktop/capabilities/site.json` (https://kancamu.site and http://localhost:5173). From any other address the app answers that the command is not allowed.
- What a command takes: the id of an app (`"native": "deckcraft"` in the data.js of the main website), never an address. The app looks the id up in its own list (`catalog.rs`), so the page cannot make it download anything else.
- What an install does: it asks GitHub for the latest release of that app, picks the file for this computer (the portable zip when there is one, because it needs no administrator, else the MSI), checks it against the SHA-256 that the release publishes (a release without one is not installed), and unpacks or runs it. The apps are kept in `%LOCALAPPDATA%\site.kancamu.app`, with their list in `state.json`.
- The icon: the only file is `tools/desktop/icons/icon.ico`, which is the `favicon.png` of the site made bigger, pixel by pixel (the logo is a pixel icon). Windows needs it to build the app (the build stops without it); the window takes its icon from it too, so there is no png.
- The progress: while `native_install` works, the app emits the event `native-progress` (`{ id, stage, received, total }`, stage is `resolving`, `downloading`, or `installing`; at most about ten times a second), and the website listens to it with `desktop.listen`. The button with the list icon in the header (only in the desktop app; on the web the browser shows its own downloads and the files are saved directly) opens the list of downloads: every install, update, and file download of this session is a row with its progress bar, a Cancel button (a download can be cancelled until it is installing: `native_cancel`), and, when it is done, Open and Remove.
- Not done yet: the other systems.

To try the site that is on your PC in the window, change `url` of the window and `frontendDist` in `tools/desktop/tauri.conf.json` to `http://localhost:5173/` and serve the folder there; change it back before you commit.

There is no workflow for the app: `node tools/scripts/prepare.mjs` (see Before a commit) tests it, builds it, and makes the installer of Windows (2 MB, needs `tauri-cli`, see the README of that folder) and puts it in `tools/desktop/bin/` with its SHA-256 in `latest.txt`, and then it is committed with the rest (see the README of that folder).

## Browser extension (Extmu)

`Extmu` records the network activity of a tab and saves it as HAR (the file that the DevTools of every browser open), JSON, or CSV. It is a Manifest V3 extension for Chrome, Edge, Brave, and the other Chromium browsers, in `tools/extmu/` (see its README): open `chrome://extensions`, turn on Developer mode, press Load unpacked, and choose that folder. Nothing leaves the browser.

## Hubmu (the command `mu`)

Hubmu installs, updates, and runs the tools of Kancamu from a terminal, with the command `mu`, (the native ArtCraft apps and Kancamu Desktop). It is a Rust program in `tools/hubmu/` (see its README), separate from the desktop app. Without `setup` it is not kept on the computer: one command downloads it, runs it with what you ask, and removes it (Windows, PowerShell):

```powershell
& ([scriptblock]::Create((irm https://kancamu.site/tools/hubmu/run.ps1))) list
```

After the command go the words of Hubmu: `list`, `install <tool>`, `update`, `run <tool>`, and more (`help`). `setup` keeps Hubmu running in the background, starts it with the system, and puts it in the PATH of your user, so that a new terminal understands `mu status` (see the next section). What Hubmu installs, and its state, are kept in `C:\Users\<you>\kancamu\hubmu`.

## Steamu tools and muai tools

A web page cannot read the Steam store by itself, nor write the files of your computer, so Steamu and muAI ask small Rust programs on the computer: `steamu/tools/` and `muai/tools/` (see their READMEs). You install no program by hand: install Hubmu once and it does the rest (Windows, PowerShell):

```powershell
irm https://kancamu.site/tools/hubmu/run.ps1 | iex
```

Hubmu starts with the system and runs in the background, on `127.0.0.1:8192`. The first time an app needs a tool, Hubmu installs it, starts it, and passes the request; a tool that is not used for ten minutes is stopped. The apps find Hubmu by themselves and, while it is not there, offer a button that opens a popup with this command.

## Before a commit

```
node tools/scripts/prepare.mjs
```

It makes everything that has to be made before a change is committed and pushed, in this order, and stops at the first thing that is wrong:

1. `check`: every script has no syntax error, and every `data.js` reads.
2. `secrets`: no file that would be committed is a secret (a key, a `.dev.vars`, a token, a private key).
3. `seo`: `sitemap.xml`, `robots.txt`, and what the search engines read in the pages.
4. `sprites`: the sprite of the icons (`assets/images/icons.webp`) and its cells in `data.js`, and the sprite of the splash screen (`assets/images/splash.webp`) when the originals (`assets/images/*_raw.*`, which are not in git) are on this computer. It says for each file whether it is the same as in the last commit.
5. `previews`: the preview card of each app whose files changed, the card of the website (`preview.png`), and the image of the repository (`.github/social-preview.png`). When a card is different from the one of the last commit, the number after `?v=` in its `og:image` is raised once (so a second run does not raise it again). `--all` makes the card of every app.
6. `desktop`: tests the desktop app, builds its installer, and writes it, its SHA-256, and `latest.txt`. If nothing in the app changed since the version in `latest.txt`, the program is kept (no new installer in the history); `--force` builds it again. To make a new version, raise `version` in `Cargo.toml` and in `tauri.conf.json`.
7. `mu`: tests the command line Hubmu, builds it, and writes it, its SHA-256, and `latest.txt` in `tools/hubmu/` (the program is kept when nothing in it changed; `--force` builds it again; a new version is made by raising `version` in `Cargo.toml`).
8. `steamu`: tests steamu tools, builds it, and writes it, its SHA-256, and `latest.txt` in `steamu/tools/` (the program is kept when nothing in it changed; `--force` builds it again; a new version is made by raising `version` in `Cargo.toml`).
9. `report`: what changed, and a warning for a file bigger than 20 MB.

`--only=a,b` and `--skip=a,b` choose steps, and `--list` shows them. Steps 4 and 5 need Chrome (the variable `CHROME` when it is not at its usual place), and steps 6, 7, and 8 need Rust with the MSVC toolchain on Windows. It does not commit and does not push: the person does, when the report is right. The only workflow left is the one of muai tools, which needs one machine for each system.

## Files that are never committed

`.gitignore` keeps these out, and a new kind of secret is added to it in the same change:

- `.dev.vars`, `.env`, `.env.*`, `*.secret`: the client secret of the sign-in (`youmu/tools/.dev.vars`), the session secret of Guyonmu (`guyonmu/tools/.dev.vars`), and any other secret.
- `*.pem`, `*.key`, `*.pfx`, `*.p12`, `*.keystore`, `*.jks`: keys and certificates, such as the signing of the desktop app.
- `node_modules/`, `target/`, `tools/desktop/gen/`, `.wrangler/`: what is built or kept by a tool.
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
- `native` (only for a project that has a native app, such as the ArtCraft apps) is its id in Hubmu: the card then has a button with only the download icon, at the left of the three dots, that opens a popup (the dialog of `popups.ask`, with `code`) with the commands of `nativeCommands` in `data.js` (a list of `{ command }`, where `{id}` is the `native` of the project: today one command, `mu run <id>`, which opens the app when it is installed, and downloads and installs it first when it is not) to paste in PowerShell, and a button that copies them (the popup has only a line that says to copy and paste them into PowerShell, and the commands: what they do is explained in the README of Hubmu, `tools/hubmu/README.md`).
- `alternatives` lists the products the project is an alternative to (one or more, product names are not translated; `[]` for none). The directory has a filter for them, and the search also finds them.
- A page of `pages` in `data.js` that has `landing` (`project`: the id of a project whose icon, name, and description make the top of the page, and `features`: cards with an `icon`, a `title`, and a `text`, and `files`: a section with a `latest` whose first file is the one that the button of the top downloads) is drawn as a landing page: the top, the cards, the files, and then the `sections` of the page. Today it is the page Downloads.
- A project with `page` (the name of a page of `pages` in `data.js`) has no folder of its own: the Open button of its card opens that page, and the tools that make pages, preview cards, and sitemap entries skip it. A project with `pinned: true` is pinned until the user pins or unpins something (after that the pins of the user are kept).
- New interface text and new tag names are written in all three languages.

## Hosting

The site is static and can be served by any static web server, at the root of a domain or under a sub-path, because every link is relative. Serve the whole folder.

## License

Copyright (c) 2026 Yuxie.

The code is free under the GNU Affero General Public License, version 3 or any later version ([LICENSE](LICENSE)): you may use, change, and share it, and whoever shares a changed version, or lets people use it through a network (a website, for example), must give them the source of the changes under the same license.

The brand and the images and icons of the owner are not under that license: they are shared under CC BY-NC-ND 4.0 (copy and share unchanged, with credit, not for commercial use). What others made (ArtCraft, muOS, the fonts, the images of the splash screen) keeps the license of its makers. [ASSETS.md](ASSETS.md) lists every file that is not under the code license, and what is still to be checked.

## Rules

The rules for language, HTML, CSS, colours, and file layout are in [RULES.md](RULES.md): the written language, the supported languages, the popups (every notice is a toast), the address (what is on the screen is in the query string), the words, the page layout, the templates, and the storage.

## Reference: what the code does

The code has no comments (RULES.md, General): what it does and how to use it is written here.

### assets/js/shared.js

```
The shared code of the apps, in one file (the page asks for one file, and not for one per part). Every part is a block of its own, so its names stay in it, and what the apps use is exported:
  urlState, i18n, popups, components, autocomplete, account, transfer, settings, storage
The parts are in this order, and a part may use the ones before it (and, when it is called later, the ones after it): theme, cleanup, url, i18n, popup, components, autocomplete, account, transfer, settings, storage.
The data is in assets/data/data.js, and the icons are in assets/icons/icons.js (the part icons, the first one, makes a variable of each).
```

### assets/js/shared.js, part icons

```
Every icon of assets/icons/icons.js is a variable of :root, --icon-<name>, that holds a data address of its SVG; the CSS uses it as a mask (mask: var(--icon-search) center / contain no-repeat).
It is made first, so the icons are there when the page is shown.
```

### assets/js/shared.js, part theme

```
Runs before first paint so a saved light theme does not flash dark.
Also follows the theme chosen in any other app of this site (same origin) while this page is open.
The effects of the Appearance page of the account app are applied here too, as layers: a div of its own (div.effect, directly in the body) for each effect that is on, and none
when it is off (the look is in assets/css/shared.css). Nothing is written on html, on body, or on any other element, and no style of the page is changed. They are the settings
"appearance" (localStorage "appearance.settings"), and there is nothing to add until the user turns one on, so nothing is written here as a default.
The apps have no default menu on a right click (the ones that have a menu of their own make it themselves)
```

### assets/js/shared.js, part cleanup

```
Deletes what an older version of the code left in this browser and that the code of today does not use any more.
The apps of Kancamu, muOS, and the apps of ArtCraft all run on one origin and share its localStorage, its databases, and its caches, so this file never deletes
"what it does not know": it deletes the names that are listed here, and only those. A name is added to a list when the code stops using it:
  - the key of localStorage that is not read or written by any app any more        (LOCAL_KEYS)
  - the database of IndexedDB or the cache of Cache Storage that no app opens now  (DATABASES, CACHES)
What the code of today uses is not here: theme, lang, account, <app>.settings, lingomu.progress, mujs.progress, drivemu.view, muai.seen.<model>,
the database "muai", and the cache "transformers-cache". (A token that is not of the sign-in with GitHub is deleted by assets/js/shared.js.)
```

### assets/js/shared.js, part url

```
Where an app keeps what is on its screen, so a reload shows the same thing: the address of the page (its query string).
An app reads it when it starts and writes it when the user changes something; it keeps only what is not the first value, so the address of a fresh page is clean.
  const folder = urlState.get("path");                  the text of a parameter, or "" when it is not there
  urlState.set({ path: "Images", view: "", q: "cat" }); writes the parameters that are given; "", null, undefined, and false take a parameter away
The apps of Kancamu open in frames of the main site: the address of the frame is not the address that the user reloads, so every change is also told to the main site
(it keeps the query string of each tab in its own address), and the main site opens the frame with it the next time. An app that is not in a frame only has its own address.
The history is not filled: the address is replaced, not added to.
```

### assets/js/shared.js, part i18n

```
Language support shared by every app (except muOS and ArtCraft).
An app keeps its texts in its own data.js:
  { "name": { "en-US": "..." }, "languages": [{ "code", "name", "dir" }], "ui": { "key": { "en-US": "...", ... } } }
The rest of the data of the app is in the same file too (the projects of the main website, the models of muAI, the file types of Drivemu): app.js reads it from i18n.data.
Mark elements in the HTML with data-i18n (text), data-i18n-html (text with <b>/<i>, from our own data.js),
data-i18n-title, data-i18n-placeholder, or data-i18n-label (aria-label), then call i18n.load().
A tag kit-* (assets/js/shared.js) takes a text for any of its attributes the same way: data-i18n-heading="key" gives heading the text of the key.
assets/data/data.js is in the folder data, beside the folder of this script. The name of the brand and its highlighted word are written there and nowhere else.
```

### assets/js/shared.js, part popup

```
Everything that pops up over the page, in every app: the questions and messages (dialogs) and the short notes (toasts).
An app never uses alert, confirm, or prompt of the browser, and never makes a popup of its own. The look is in assets/css/shared.css (.shared-dialog*, .shared-toast*), the same in every app.

A dialog, which waits for an answer:
  if (await popups.ask({ text: "Delete this chat?", ok: "Delete" })) { ... }       true when the user confirms, false when not
  const name = await popups.ask({ text: "Chat name:", value: "Old name" });         the text the user typed, or null when cancelled
  await popups.tell({ text: "Saved." });                                            a message with one button
  The options are text, title, code (a command or a piece of code that the dialog shows in a block that can be selected, with its line breaks), ok, cancel (the texts of the buttons; they are in the language of the page when not given), value, and kind (the border: info, warning, error, or success; none is the normal border).

A sheet, a panel at an edge of the page (a drawer is a sheet at the bottom); it waits until it is closed:
  await popups.sheet({ title: "Edit profile", text: "What is in it.", side: "end" });    side: start, end (the default), top, or bottom
  await popups.sheet({ title: "Filters", node: someElement, side: "bottom" });             a node instead of a text

A command, a search with a list under it; it gives the value of the item that is picked, or null:
  const value = await popups.command({ items: [{ label: "Open", hint: "Ctrl O", value: "open" }] });

A toast, a short note at the bottom of the page that goes away by itself:
  popups.toast("Copied.");
  popups.toast("Failed.", { kind: "error" });                                       the kind gives the colour of the border and the icon
  const note = popups.toast("Deleting...", { kind: "info", duration: 0 });          stays until it is closed
  note.set("Still deleting..."); note.close();
  const bar = popups.toast("Uploading...", { duration: 0, progress: 0 });           with a progress bar (0 to 1)
  bar.set("Uploading 3 of 9", 0.33); bar.close();
  The options are kind, duration (milliseconds; 0 stays until closed), and progress.
  The kinds are the colours with their meaning: success (green, a good thing, the default), info (blue, neutral, the default with progress),
  warning (yellow, be careful), and error (red, a bad or sensitive thing: a failure, a deletion). An error and a warning stay longer.

The texts of the buttons are in the part popup of assets/data/data.js, in every supported language. It is in the same file as i18n (assets/js/shared.js).
```

### assets/js/shared.js, part components

```
The small helpers that every app wrote again, made once. They go with the templates of shared.css; Kitmu shows each of them.
  components.element("div", "card", "Text")                  an element with a class and a text
  components.icon("trash")                                   <span class="icon icon-trash"></span>
  components.formatSize(1536000)                             "1.5 MB", with the numbers of the language of the page
  components.extensionOf("Image.PNG")                        "png" (an empty text when there is no dot)
  const say = components.status(document.getElementById("status"));
  say("Choose a file.");                                     the hint line of the footer (a notice is a popup: popups.toast)
  const menu = components.drawer({ sidebar, button });       the sidebar that opens over the main on a narrow screen
  menu.set(true);                                            opens it (Escape closes it and gives the focus back to the button)
  components.download("notes.txt", "Hello", "text/plain");   saves a text or a Blob as a file
  components.expand({ toggle, body, open: false });          a button that opens and closes its body (the expandable part of the template)
  components.menu({ anchor, items });                         a menu under a button (items: { label, icon, danger, onSelect, hint, checked } or { separator: true }; hint is a text at the end of the item, such as a shortcut, and checked, true or false, puts a check mark or an empty place at the start, for an item that is on or off);
                                                              onSelect that gives false keeps it open; { point: { x, y } } instead of anchor is a context menu
  components.select({ trigger, options, value, onChange });   a button that shows the value and opens a menu of the options
  components.otp({ length, onComplete });                     one input for each character of a code (its element is .element)
  components.resizable(container);                            the handle between two panels moves with the pointer and the arrows
  components.carousel(root);                                  the buttons data-carousel="previous" and "next" move the track
  components.calendar({ selected, onSelect });                a month of days (its element is .element)
  components.chart({ type: "bar" or "line", data });          an svg; data is [{ label, value }]
  components.dataTable({ columns, rows, pageSize, labels });  a table with a filter, a sort on each column, and pages
  components.scroller(container);                             follow() keeps the end in view only while the reader is at the end
  components.questionnaire({ items, labels, onSubmit });      questions one after another, with choices
  <kit-alert kind="error" heading="Failed">The text.</kit-alert>   a component with several parts is one tag: kit-alert, kit-card, kit-item, kit-empty, kit-attachment, kit-message.
                                                              It builds its parts, so a change of the component reaches every app; the attributes are properties too (element.heading = "...").
  components.make("alert", { kind: "error", heading: "Failed" }, ["The text."])   the same from a script
  The parts of the page are tags too: <kit-header theme menu>, <kit-sidebar>, <kit-footer status>; and kit-collapsible, kit-breadcrumbs, kit-tabs, kit-pagination,
  kit-trace-line, kit-marker, kit-field, kit-search. Their texts that are the same in every app (the account button, the copyright) are in assets/data/data.js.
  components.closeOverlay();                                  closes the menu or the popover that is open
  components.popover({ anchor, content });                    a panel with anything in it, under a button; both close on Escape, on a click outside, on a scroll
```

### assets/js/shared.js, part autocomplete

```
Autocomplete for the search inputs of every app: while the user types, a list of suggestions shows under the input.
  autocomplete.attach(input, { suggestions: () => ["Documents", "Images"] });
suggestions gives the texts to offer (it is asked each time the user types, so it can follow what the page shows).
A suggestion that is picked is put in the input, and the input gets an "input" event, so the search runs as if it was typed.
Keys: arrow down and up move through the list, Enter picks the marked suggestion, Escape closes the list.
The list is drawn by the page itself (not the datalist of the browser), in the style of the app (see assets/css/shared.css).
```

### assets/js/shared.js, part account

```
The GitHub sign-in shared by every app (they all run on one origin).
The account is kept in localStorage under the key "account" as { token, login, name, avatar }.
Sign in once in any app and every other app, open or opened later, knows it.
The sign-in is "Sign in with GitHub" (an OAuth App): account.signInWithGitHub() sends the whole page to GitHub, GitHub sends it back to youmu/callback.html,
and account.finishSignIn() trades the code for a token through the Worker of kancamu-auth (the only place that knows the client secret).
The token has the scope "repo" (assets/data/data.js), because the storage of the apps is a private repository of the user.
A token that GitHub made to expire is not an account any more once it has: the apps ask for the sign-in again.

The sign-in screen, the profile, and the settings of every app are pages of the account app (/youmu), chosen by the query string
(?page=login, ?page=profile, ?page=settings&app=<app>), so no other web builds its own:
  account.open()              opens the account app in a dialog over the current page: the profile, or the sign-in when there is no account
  account.open("settings")    opens a page of it: "login", "profile", or "settings"
  account.bind(btn)           makes a button with the class "account" open the settings of the app (the profile or the sign-in when the app has none),
                              and show the avatar when signed in
An app has one button for all of it. The dialog knows the app that opened it (the first folder of the address, such as muai), so it opens on the settings
of that app; the sidebar of the account app has the profile and the settings of every other app.
```

### assets/js/shared.js, part transfer

```
TODO: this file and the main website work around what the browser does not give (see TODO.md, "Retest"). Retest it from time to time, to make it plain.
Files of the Drive that can be dragged out of an app, with the types of drag that the browsers know.
 - An image is dragged as a real <img> with the whole image, so the drop area of any app (ours or somebody else's) gets it as a file (dataTransfer.files), like a
   file of the computer. A page cannot put a file in a drag by itself (Chrome drops it), so the file is given to the browser as an image: an invisible <img> lies over
   the element, and is the thing that is dragged.
 - Any other file (a video, a document) is dragged as a link (text/uri-list) to the file, and its name (text/plain). The browsers have no drag that carries such a file
   to another site; the apps of Kancamu take the link and read the file from it (transfer.take).
The file has to be there when the drag starts, so it is read from the Drive while the pointer is over the element.
  transfer.drag(element, source, region)   makes an element draggable as a file; source is { id, name, size, image, load }, or a function that gives it (for a
                                           viewer that shows one file after another); load() gives the Blob. region is a function that gives the part of the element
                                           where an image is dragged (the whole element if left out).
  await transfer.take(event)               the files of a drop: the ones of the computer, an image of the Drive, or a file of the Drive that came as a link
  The main website is told (a message to the parent page) which file an app drags, and gives it to the app of any tab as a real file (see app.js).
  transfer.dragging                        true while a file of this page is being dragged (a page does not take its own file)
```

### assets/js/shared.js, part settings

```
The settings of the apps, shared by every app (they all run on one origin).
Everything of an app that the user can adjust (except how a list is shown and sorted) is one of its settings, kept in localStorage under "<app>.settings",
and can be set in the account app (/youmu/?page=settings&app=<app>, opened by the account button of the app). An app has no settings screen of its own,
but it can keep a control for a setting in its page: the control and the account app write the same settings, and each follows the other.
  settings.set("muai", values)               saves the settings of the app (the control of an app, and the account app)
  settings.get("muai", defaults)              the settings of the app: the defaults, over which the saved values
  settings.onChange("muai", defaults, fn)     runs fn(settings) when the account app saves a change
  settings.listen("muai", fn)                 runs fn(message) when the account app did something to the data of the app
                                              (deleted its chats, reset its drive...), so the app shows what is left
Only the account app calls reset and announce.
```

### assets/js/shared.js, part storage

```
The GitHub storage shared by the apps that keep data for the user (they all run on one origin).
One private repository named after the brand (<id>-data, with the id of assets/data/data.js), on its default branch (main).
Every app has a folder of its own in the folder AppData: AppData/drivemu, AppData/muai, AppData/lingomu, and so on. An app only touches its own folder,
and the paths that it gives are inside that folder (the folder is added here), so "a.json" of muai is AppData/muai/a.json in the repository.
The Drive is not the folder of an app: it is the whole repository, as Drivemu shows it like a file explorer (Documents, Images, Videos, and Audio are next to AppData,
and AppData is a folder like the others in it). storage.drive() opens it, and its paths are the ones of the repository.
  const store = await storage.connect("muai");           opens the folder of the app, creating the repository when it is not there yet
  const drive = await storage.drive();                   opens the whole repository (the Drive)
  const text = await storage.readFile(store, "a.json");  the text of a file of the folder, or null
  await storage.writeFile(store, "a.json", text);        saves a file of the folder, and gives its new sha
  await storage.list(store, "folder");                   [{ name, sha }] of a folder inside the folder of the app
  await storage.tree(store);                             { files: [{ path, size }], truncated } every file of the folder of the app, in every folder
  await storage.readBinary(store, "a.jpg");              the bytes of a file (a Uint8Array), or null
  await storage.writeBinary(store, "a.jpg", bytes);      saves bytes
  await storage.removeFile(store, "a.json");             deletes a file
store.root is the whole folder of the app in the repository ("AppData/muai", and "" for the Drive), and store.system (for the Drive) the names at the root of the repository
that are not files that the user made: AppData and README.md, and store.own (for the Drive) the folder of the data of Drivemu itself, AppData/drivemu.
An app that works with the git data API itself (Drivemu, the reset of the account app) uses them.
The repository is made without a README: its first commit is the empty file AppData/.gitkeep.
Two apps may save at the same moment on the same branch: GitHub then answers 409, and a save or a delete is tried again.
The account (assets/js/shared.js) must be signed in.
```

### assets/js/shared.js, part desktop

`desktop` is one object, written once, for what only the desktop app (`tools/desktop/`) can do. `desktop.available` says whether the page runs in it (the global of Tauri is there), and `desktop.call(command, args)` asks the app and gives a promise: the answer, or an error that says why not (the address is not allowed, the app is not in the list, it is not installed). An app of the website asks `desktop.available` first, and shows the extra only when it is true. Today only the menu of the main website uses it (`nativeItems` in its app.js), for a project that has `"native"` in its data.js.

### tools/scripts/seo.mjs

```
Makes what a search engine reads in the pages of Kancamu (RULES.md, HTML 10): sitemap.xml, robots.txt, and, in the index.html of every project that has a folder (the main website too: its entry in data.js has the url ./),
the title, the canonical address, the structured data (JSON-LD), and a text for the visitors without JavaScript (<noscript>, with the link to the main website). It is the same for every project: the folder comes from the url of the entry.
Everything comes from the main data.js (the name, the description, the tags), so it follows an app that changes or is added. It is safe to run again: its parts are between markers.
  node tools/scripts/seo.mjs
It needs Node 20 or newer. The address of the website is in CNAME.
```

### tools/scripts/og-cards.mjs

```
Makes the preview image of the main website and of every app of Kancamu (preview.png, 1200x630): the images that the Open Graph tags point to (RULES.md, HTML 9).
The images are not drawn here. Their source is the cards of the section Previews of Assetmu (in assetmu/app.js, shown alone with assetmu/?preview=<app>): this script
opens each card in Chrome, in a window of 1200 x 630, and takes its picture. (The button "Save as image" of Assetmu makes the same image from the same card.)
Run it again when the name, the description, the icon, or the colour of an app changes, or the first image of the splash screen, and raise the number of "?v=" in the og:image
of the app, so the sites that keep the old image in their cache ask for the new one.
  node tools/scripts/og-cards.mjs            the main website and every app
  node tools/scripts/og-cards.mjs hashmu     one of them, by its id (kancamu is the main website)
It needs Node 20 or newer and Chrome (the address of chrome.exe is in the variable CHROME when it is not at its usual place).
```

### tools/scripts/repo-card.mjs

```
Makes the social preview of the repository, .github/social-preview.png (1280x640, the size that GitHub asks for), from the data of the site: the logo and the name with its highlighted word (assets/data/data.js), the line of the splash screen (the "splash.tagline" of data.js), the license, and the icons of the apps made here.
Everything important is inside a border of 80 px (40 pt), so nothing is cropped. The image is drawn by Chrome from a page that the script writes in a temporary folder.
  node tools/scripts/repo-card.mjs                  makes .github/social-preview.png
  node tools/scripts/repo-card.mjs <file>           makes it at another place (the path is from the root of the repository)
It needs Node 20 or newer and Chrome (the address of chrome.exe is in the variable CHROME when it is not at its usual place).
GitHub does not read this file from the repository: upload it in the Settings of the repository, General, Social preview.
```

### tools/scripts/sprites.mjs

```
Makes the sprites of the main website: one file with many images, so a page asks for one file and not for one for every image (RULES.md, Images).
  assets/images/splash.webp   the images of the splash screen (data.js, "splash", "images"), the whole file is a square of 768 px (four images of 384 px in a grid of 2 x 2)
  assets/images/icons.webp     the icons of all the apps of the directory (data.js, "projects"), in two blocks side by side: the pixel icons (16 px or less, as they are, in cells of 16 px)
                              and the icons of other makers (ArtCraft, TraceDraw: made smaller, 48 px at most, smoothly, in cells of 48 px). Each block is a grid as square as it can be.
The favicon.png of each app stays: it is the favicon of its app. The splash has no single files: its images are in the sprite, and their originals (<name>_raw) are the source.
It also writes in data.js what app.js needs to cut the sprites ("splash.sprite" and "iconSprite"), so run it again when an image or an app is added.
  node tools/scripts/sprites.mjs            both
  node tools/scripts/sprites.mjs icons      only the icons
  node tools/scripts/sprites.mjs splash     only the splash (it needs the originals: assets/images/<name>_raw.png or .jpg, which are not kept in the repository)
The pictures are made by Chrome (a page of this script, with a canvas), so it needs Node 20 or newer and Chrome (the variable CHROME has the address of chrome.exe
when it is not at its usual place). Nothing is installed.
```

### assets/data/data.js

```
The shared data of the apps: what the files of assets/js read (the brand, the texts of the popups and of the kit, the sign-in, and the Appearance page). Every part is a named export.
```

### assets/icons/icons.js

```
The icons of the apps, in one file: the name of an icon (the name of its old file) and its SVG. assets/js/shared.js makes a variable of each, --icon-<name> (a data address of the SVG), on :root,
and the CSS uses the variable as the mask of an icon: mask: var(--icon-search) center / contain no-repeat. The colour of an icon is the colour of the text (currentColor).
```
