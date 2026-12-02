# Extmu

A browser extension (Chrome, Edge, Brave, and other Chromium browsers, version 114 or newer) that records the network activity of a tab and saves it as a **HAR** file (the format that the DevTools of every browser can open), **JSON**, or **CSV**. Nothing leaves your browser: there is no server, no account, and no analytics.

## Install it

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Press **Load unpacked** and choose this folder (`assets/tools/extmu`).
3. Press the icon of Extmu: the panel opens at the side of the browser, one page with four tabs, like the apps of Kancamu: **Network** (record a tab and look at its requests), **Media** (the video, audio, and images that a tab loads, found by itself, ready to save), **Summary** (a short summary of the text of a tab), and **Translate** (the text of a tab in another language). They are four features, each with its own tab, its own texts, and its own code: **Record** belongs to Network, and Media does not need it. The tab that you leave open is remembered.

## Use it

1. Open the page that you want to look at, then press **Record** at the start of the tab Network (it records the tab that is in front).
2. Use the page, or reload it. Every request shows up with an icon that tells what it is (a document, a style, a script, an image, a sound or a video, a font, a call of the page to a server, a WebSocket, a redirect, or a failure), its status, method, name, type, size, and time, and a bar of the waterfall that shows when it started and how long it took. Above the list the overview shows all the requests as lines, with a blue line where the page was ready (`DOMContentLoaded`) and a red one where it was loaded (`Load`), and under it the numbers: how many requests, how much was transferred and how much the resources weigh, and when it finished.
3. Press a request to see it: **Headers** (parsed or raw), **Payload** (the query string, the form data, or the JSON that was sent), **Preview** (JSON as a tree you can open, an image, or a page shown without scripts and without loading anything), **Response**, **Initiator** (what in the page made the request, with the call stack), **Cookies** (the ones sent and the ones set, and why a cookie was blocked), **Timing**, and **Messages** (a WebSocket or an event stream).
4. Press **Export** for **HAR**, **JSON**, or **CSV**, and the button with the arrow above the list to **import** a HAR file (from Extmu or from the DevTools): it opens as a recording of its own. A recording stays when you press **Stop**, and when the tab is closed; the list at the top keeps one recording for each tab, and the cross removes one.

### The list

- **Columns:** press the title of a column to sort by it, drag the edge of a title to change its width, and press the right button on a title to show or hide a column (Initiator is hidden at first). The choice is kept.
- **Types:** the buttons under the filter choose what to show; hold Ctrl (or Cmd) to choose several.
- **Filter:** words that must all be in the address, the method, or the type; `-word` leaves out what has it; `/pattern/` is a regular expression; and these keys work too: `domain:` (with `*`), `method:`, `status-code:`, `mime-type:`, `scheme:`, `larger-than:` (`10k`, `1m`), `is:running`, `is:from-cache`, `is:service-worker-intercepted`, `is:redirect`, `has-response-header:`, and `resource-type:`. **Invert** shows what the filter hides, and **More filters** has the status, hiding `data:` addresses and addresses of extensions, and only third-party requests.
- **Size:** what was transferred, and under it what the resource weighs without compression; a request that came from a cache, a service worker, or a prefetch says so.
- **The right button on a request:** open it in a new tab; copy its address, its headers, or its response; copy it as cURL (bash or cmd), PowerShell, `fetch`, Node.js `fetch`, or HAR, or copy all the requests as cURL or HAR; save the response as a file; **replay** the request (it is sent again from the page, so it shows up in the list too); and block its address or its domain.

### Options

- **Keep log** (on at first): when it is off, the list is cleared when the page goes to another page.
- **Disable cache** and **Throttling** (offline, slow 3G, fast 3G, 4G) work on the tab that records, like in the DevTools, and the button with the arrows clears the cache of the browser.
- **Search** (the magnifying glass) looks in the addresses, the headers, the bodies of what was sent, the bodies of what was received, and the messages of all the requests, with *Match case* and *Regular expression*; press a result to go to its request.
- **Request blocking** (the lock) lists the addresses that are blocked while you record (`*` stands for anything); a blocked request fails and shows in red.
- What to keep of the responses (nothing, text only, or everything), by default only text bodies of at most 1 MB, and at most 50 MB for a recording, so that a long recording does not fill the memory; the limits are in `config.js`. The small picture of an image in the list is shown when the body of the image was kept (choose *Keep all bodies*).

While it records, the browser shows a bar that says Extmu is debugging the tab. That is how the network is read (the same interface that the DevTools use), and the bar goes away when you stop. A page that the browser does not let extensions debug (`chrome://` pages, the Chrome Web Store, and the pages of other extensions) cannot be recorded; the panel says so.

## Download a video

1. Open the page and play the video. There is nothing to start: Extmu finds the video, audio, and images that the tab loads by itself, and the icon shows how many it found on this tab.
2. Open the tab **Media**: it lists what the page loaded that can be saved, one line for each choice (for example *Video and audio, 720p*, *Video only*, *Audio only*, or *Image*), with its kind (MP4, HLS, or DASH), quality, and size, and a thumbnail (the list below the note can be limited to one type with the filter above it: all types, video, audio, or images): the first frame of the video, taken from the first bytes of the file (or the first segment of the stream), so that you can tell which one is the video that you are watching. When the first frame cannot be read (the browser cannot play its codec, or the file has no index at its start), the line shows its icon instead.
3. Press **Download**. The progress shows in the line, **Cancel** stops it, and the file is saved by the browser with the title of the page and the quality as its name.

What it finds is what the page asks for, so it works for any site whose player loads plain files or playlists, without a list of sites: a file (`mp4`, `webm`, `m4a`, `mp3`, and the like, also when the player asks for it by pieces with parameters such as `range`, `bytestart`, and `byteend`), an **HLS** playlist (`.m3u8`, with its qualities and its separate audio, with `AES-128` encryption read like the player reads it), or a **DASH** manifest (`.mpd`, with a template, a timeline, or a list of segments). A video and an audio that the player loads apart are joined into one MP4 (a fragmented MP4: it plays in the browsers, in VLC, and in the players of Windows and macOS).

What it does not do, and says so:

- A stream that is **protected (DRM**: Widevine, PlayReady, FairPlay, `SAMPLE-AES`, or encrypted tracks) is shown as protected and is never downloaded; the protection is not worked around.
- A **live** stream is not downloaded.
- A video and an audio that cannot be joined (a `TS` video with separate audio, a WebM pair, or an MP4 that is not fragmented) are saved as two files, and the panel says so.
- A site whose player does not load a file or a playlist cannot be read this way. **YouTube** now streams its web player with SABR (a `POST` of `application/vnd.yt-ump` and no address of a video file; the addresses of files that the player tries answer 403), so Extmu cannot save from it. Instagram, Threads, X, and TikTok are served by files, HLS, or DASH in the ways above, but each site changes how, and its pages often need a login; Extmu has been tried with files, HLS, and DASH made for the tests, not with those sites.
- The file is read with the cookies of the browser and with the address of the page as its referrer, the way that the page reads it, so it works while the address of the stream is still valid; a stream that expires needs to be loaded again by playing the video again.

Download only what you have the right to keep, and respect the terms of the site and the copyright.

## Summarize a page

1. Open the page and press **Summarize** in the tab **Summary**. Choose *Key points* or *In short* first.
2. Extmu reads the text of the tab (the article or the main part of the page) and gives it to the summarizer that is built into Chrome (Gemini Nano). It runs on your computer: the text is not sent anywhere, and Extmu keeps nothing of it. A long page is cut into parts that are summarized one by one, then together.
3. The first time, Chrome downloads its model, with a percent that the tab shows; it needs free disk space and a computer that is strong enough. When the browser has no summarizer (it needs Chrome 138 or newer on a computer), or this computer cannot run it, the tab says so and the button stays off.
- The summary is written in English, Spanish, or Japanese (the language of the panel, or English), the languages that the summarizer of Chrome writes. A page in another language can still be read, but the quality is not promised.
- A summary of a small model is a short guide, not a source: it can miss things or be wrong.
- Pages that the browser closes to extensions (chrome:// pages and the store of Chrome) cannot be read.

## Translate a page

1. Open the page, choose the language in the tab **Translate**, and press **Translate**. The language that you chose last is remembered, and the first one is the language of the panel.
2. Extmu reads the text of the tab, finds its language (the detector that is built into Chrome, or the language that the page says it has), and translates it paragraph by paragraph with the translator that is built into Chrome. It runs on your computer: the text is not sent anywhere, and Extmu keeps nothing of it. The translation shows in the panel as it is made, and the page itself does not change.
3. The first time for a pair of languages, Chrome downloads a small model, with a percent that the tab shows. When the browser has no translator (it needs Chrome 138 or newer on a computer), or it cannot translate that pair, the tab says so.
- Only the text of the article or of the main part of the page is translated, up to a limit (30000 characters), not the menus, the pictures, or the layout.
- A page that is already in the language that you chose is not translated.
- Pages that the browser closes to extensions (chrome:// pages and the store of Chrome) cannot be read.

## What it asks for

- `debugger`: to read the network of the tab that you **Record**, and only that tab, only while you record (the browser shows its bar that says it is being debugged).
- `webRequest` and access to all sites: so that **Media** can see, in every tab, the type and the address of what the page loads, and find the video, audio, and images by itself (an image smaller than 20 KB, like an icon or a tracking pixel, is left out). It looks at the addresses and the types of the answers only (never the pages, the forms, or the history), keeps only the addresses of the media that it found, for each tab, until the tab goes to another page or closes, and ignores its own requests. Nothing is sent anywhere.
- `declarativeNetRequest`: to read a file that you chose to download with the address of the page as its referrer, as the page reads it, because some servers refuse a file without it. It is only for the requests of Extmu itself.
- `scripting`: so that **Summary** and **Translate** can read the text of the tab when you press their button, and only then.
- `sidePanel`: to show the panel beside the page.
- `storage`: to remember the options (what to keep of the responses, keep log, cache, throttling, the blocked addresses), the columns, the tab, and the addresses of the media found (until the tab changes page).

The recordings of **Network** are kept in the IndexedDB of the extension (the database `extmu`) so that they survive when the browser stops the worker of the extension; they are deleted with the cross of the list, with **Clear**, or when the extension is removed.

## What is in it

| File | What it does |
| --- | --- |
| `manifest.json` | The extension (Manifest V3). |
| `background.js` | The worker: it attaches the debugger, turns the events of the network into requests (redirects are separate requests, a WebSocket keeps its messages), asks for the bodies, and keeps the recordings. |
| `panel.html`, `panel.css`, `tabs.js` | The one page of the panel: the tabs and the base of the look (including the bar and the result that Summary and Translate share); `tabs.js` shows one tab and hides the other, and remembers it. |
| `network.css`, `network.js` | The tab **Network**: the button **Record**, the toolbar, the list with its columns, the waterfall and the overview, the filters, the details, the menus, the search, and the blocking. |
| `media.css`, `media-page.js` | The tab **Media**: the list of what can be downloaded, with its progress. |
| `summary.js` | The tab **Summary**: reads the text of the tab and asks the summarizer of Chrome for a summary. |
| `translate.js` | The tab **Translate**: reads the text of the tab, finds its language, and asks the translator of Chrome to translate it. |
| `common.js` | What the tabs share: the texts, the icons, the messages to the worker, and the sizes and times. |
| `filter.js` | The filter: words, `-word`, `/pattern/`, the keys (`domain:`, `status-code:`, and the others), the types, the status, and the options. |
| `views.js` | What the details show: the tree of JSON, the payload, the preview (a page is shown in a frame with no scripts and a policy that loads nothing), the cookies, the initiator, and the messages. |
| `copy.js` | The commands that repeat a request: cURL (bash and cmd), PowerShell, `fetch`, and Node.js `fetch`. |
| `finder.js` | Watches the answers that every tab gets (`webRequest`), picks the ones that are media (files, HLS playlists, DASH manifests), and keeps their addresses for each tab; the icon shows how many. |
| `media.js` | Reads what the finder found (the files, the HLS playlists, and the DASH manifests), makes the choices (video and audio, video only, audio only), and downloads them piece by piece, decrypting `AES-128`. |
| `mp4.js` | Reads the boxes of an MP4 (its tracks, its codec, whether it is fragmented) and joins a fragmented video and a fragmented audio into one MP4. |
| `hls.js`, `dash.js` | Read an HLS playlist and a DASH manifest. |
| `har.js` | Builds the HAR, the JSON, and the CSV, reads a HAR file back, and works out the timing of a request. |
| `config.js` | The limits, the types of body that are text, the groups of the filters, the icons of the requests, the columns, and the speeds of the throttling. |
| `_locales/` | The texts, in English, Chinese (`zh_CN`), and Arabic. |
| `vendor/` | A copy of the shared look of Kancamu (`assets/css/shared.css`, its fonts, and its icons), made by `node assets/tools/extmu-sync.mjs`; it is also made by `node assets/tools/prepare.mjs` (the step `extmu`), which checks the manifest and the texts too. |
| `icons/` | The icon of the extension in 32, 48, and 128 pixels, made from `favicon.png` without smoothing, so that the pixels stay sharp. |

## Try it without a browser window

Chrome 137 and newer ignore `--load-extension`; to load it from a script, start Chrome with `--enable-unsafe-extension-debugging` and `--remote-debugging-pipe` and send `Extensions.loadUnpacked` with the path of this folder.
