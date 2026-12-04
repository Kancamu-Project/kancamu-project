# Reference: what the code does

The shared files of the apps and the scripts that make the project, one section for each. How to change the project is in the [development guide](development.md).

The code has no comments (RULES.md, General): what it does and how to use it is written here.

## assets/js/shared.js

```
The shared code of the apps, in one file (the page asks for one file, and not for one per part). Every part is a block of its own, so its names stay in it, and what the apps use is exported:
  urlState, i18n, popups, components, autocomplete, account, transfer, settings, storage
The parts are in this order, and a part may use the ones before it (and, when it is called later, the ones after it): theme, cleanup, url, i18n, popup, components, autocomplete, account, transfer, settings, storage.
The data is in assets/data/data.js, and the icons are in assets/icons/icons.js (the part icons, the first one, makes a variable of each).
```

## assets/js/shared.js, part icons

```
Every icon of assets/icons/icons.js is a variable of :root, --icon-<name>, that holds a data address of its SVG; the CSS uses it as a mask (mask: var(--icon-search) center / contain no-repeat).
It is made first, so the icons are there when the page is shown.
```

## assets/js/shared.js, part theme

```
Runs before first paint so a saved light theme does not flash dark.
Also follows the theme chosen in any other app of this site (same origin) while this page is open.
The effects of the Appearance page of the account app are applied here too, as layers: a div of its own (div.effect, directly in the body) for each effect that is on, and none
when it is off (the look is in assets/css/shared.css). Nothing is written on html, on body, or on any other element, and no style of the page is changed. They are the settings
"appearance" (localStorage "appearance.settings"), and there is nothing to add until the user turns one on, so nothing is written here as a default.
The apps have no default menu on a right click (the ones that have a menu of their own make it themselves)
```

## assets/js/shared.js, part cleanup

```
Deletes what an older version of the code left in this browser and that the code of today does not use any more.
The apps of Kancamu, muOS, and the apps of ArtCraft all run on one origin and share its localStorage, its databases, and its caches, so this file never deletes
"what it does not know": it deletes the names that are listed here, and only those. A name is added to a list when the code stops using it:
  - the key of localStorage that is not read or written by any app any more        (LOCAL_KEYS)
  - the database of IndexedDB or the cache of Cache Storage that no app opens now  (DATABASES, CACHES)
What the code of today uses is not here: theme, lang, account, <app>.settings, lingomu.progress, mujs.progress, drivemu.view, muai.seen.<model>,
the database "muai", and the cache "transformers-cache". (A token that is not of the sign-in with GitHub is deleted by assets/js/shared.js.)
```

## assets/js/shared.js, part url

```
Where an app keeps what is on its screen, so a reload shows the same thing: the address of the page (its query string).
An app reads it when it starts and writes it when the user changes something; it keeps only what is not the first value, so the address of a fresh page is clean.
  const folder = urlState.get("path");                  the text of a parameter, or "" when it is not there
  urlState.set({ path: "Images", view: "", q: "cat" }); writes the parameters that are given; "", null, undefined, and false take a parameter away
The apps of Kancamu open in frames of the main site: the address of the frame is not the address that the user reloads, so every change is also told to the main site
(it keeps the query string of each tab in its own address), and the main site opens the frame with it the next time. An app that is not in a frame only has its own address.
The history is not filled: the address is replaced, not added to.
```

## assets/js/shared.js, part i18n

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

## assets/js/shared.js, part popup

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

## assets/js/shared.js, part components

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
  components.landingCards(list, tr)                          the cards of a landing page: one for each { icon, title, text } of the list, with the keys of the texts that tr gives
  components.landingSteps(list, tr)                          the numbered steps of a landing page: one for each { title, text }
  components.landingFaq(list, tr)                            the questions of a landing page, as collapsibles: one for each { question, answer }
  The parts of the page are tags too: <kit-header theme menu>, <kit-sidebar>, <kit-footer status>; and kit-collapsible, kit-breadcrumbs, kit-tabs, kit-pagination,
  kit-trace-line, kit-marker, kit-field, kit-search. Their texts that are the same in every app (the account button, the copyright) are in assets/data/data.js.
  components.closeOverlay();                                  closes the menu or the popover that is open
  components.popover({ anchor, content });                    a panel with anything in it, under a button; both close on Escape, on a click outside, on a scroll
```

## assets/js/shared.js, part autocomplete

```
Autocomplete for the search inputs of every app: while the user types, a list of suggestions shows under the input.
  autocomplete.attach(input, { suggestions: () => ["Documents", "Images"] });
suggestions gives the texts to offer (it is asked each time the user types, so it can follow what the page shows).
A suggestion that is picked is put in the input, and the input gets an "input" event, so the search runs as if it was typed.
Keys: arrow down and up move through the list, Enter picks the marked suggestion, Escape closes the list.
The list is drawn by the page itself (not the datalist of the browser), in the style of the app (see assets/css/shared.css).
```

## assets/js/shared.js, part account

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

## assets/js/shared.js, part transfer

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

## assets/js/shared.js, part settings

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

## assets/js/shared.js, part storage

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

## scripts/seo.mjs

```
Makes what a search engine reads in the pages of Kancamu (RULES.md, HTML 10): sitemap.xml, robots.txt, and, in the index.html of every project that has a folder (the main website too: its entry in data.js has the url ./),
the title, the canonical address, the structured data (JSON-LD), and a text for the visitors without JavaScript (<noscript>, with the link to the main website). It is the same for every project: the folder comes from the url of the entry.
Everything comes from the main data.js (the name, the description, the tags), so it follows an app that changes or is added. It is safe to run again: its parts are between markers.
  node scripts/seo.mjs
It needs Node 20 or newer. The address of the website is in CNAME.
```

## scripts/og-cards.mjs

```
Makes the preview image of the main website and of every app of Kancamu (preview.png, 1200x630): the images that the Open Graph tags point to (RULES.md, HTML 9).
The images are not drawn here. Their source is the cards of the section Previews of Assetmu (in assetmu/app.js, shown alone with assetmu/?preview=<app>): this script
opens each card in Chrome, in a window of 1200 x 630, and takes its picture. (The button "Save as image" of Assetmu makes the same image from the same card.)
Run it again when the name, the description, the icon, or the colour of an app changes, or the first image of the splash screen, and raise the number of "?v=" in the og:image
of the app, so the sites that keep the old image in their cache ask for the new one.
  node scripts/og-cards.mjs            the main website and every app
  node scripts/og-cards.mjs hashmu     one of them, by its id (kancamu is the main website)
It needs Node 20 or newer and Chrome (the address of chrome.exe is in the variable CHROME when it is not at its usual place).
```

## scripts/repo-card.mjs

```
Makes the social preview of the repository, .github/social-preview.png (1280x640, the size that GitHub asks for), from the data of the site: the logo and the name with its highlighted word (assets/data/data.js), the line of the splash screen (the "splash.tagline" of data.js), the license, and the icons of the apps made here.
Everything important is inside a border of 80 px (40 pt), so nothing is cropped. The image is drawn by Chrome from a page that the script writes in a temporary folder.
  node scripts/repo-card.mjs                  makes .github/social-preview.png
  node scripts/repo-card.mjs <file>           makes it at another place (the path is from the root of the repository)
It needs Node 20 or newer and Chrome (the address of chrome.exe is in the variable CHROME when it is not at its usual place).
GitHub does not read this file from the repository: upload it in the Settings of the repository, General, Social preview.
```

## scripts/sprites.mjs

```
Makes the sprites of the main website: one file with many images, so a page asks for one file and not for one for every image (RULES.md, Images).
  assets/images/splash.webp   the images of the splash screen (data.js, "splash", "images"), the whole file is a square of 768 px (four images of 384 px in a grid of 2 x 2)
  assets/images/icons.webp     the icons of all the apps of the directory (data.js, "projects"), in two blocks side by side: the pixel icons (16 px or less, as they are, in cells of 16 px)
                              and the icons of other makers (ArtCraft, TraceDraw: made smaller, 48 px at most, smoothly, in cells of 48 px). Each block is a grid as square as it can be.
The favicon.png of each app stays: it is the favicon of its app. The splash has no single files: its images are in the sprite, and their originals (<name>_raw) are the source.
It also writes in data.js what app.js needs to cut the sprites ("splash.sprite" and "iconSprite"), so run it again when an image or an app is added.
  node scripts/sprites.mjs            both
  node scripts/sprites.mjs icons      only the icons
  node scripts/sprites.mjs splash     only the splash (it needs the originals: assets/images/<name>_raw.png or .jpg, which are not kept in the repository)
The pictures are made by Chrome (a page of this script, with a canvas), so it needs Node 20 or newer and Chrome (the variable CHROME has the address of chrome.exe
when it is not at its usual place). Nothing is installed.
```

## assets/data/data.js

```
The shared data of the apps: what the files of assets/js read (the brand, the texts of the popups and of the kit, the sign-in, and the Appearance page). Every part is a named export.
```

## assets/icons/icons.js

```
The icons of the apps, in one file: the name of an icon (the name of its old file) and its SVG. assets/js/shared.js makes a variable of each, --icon-<name> (a data address of the SVG), on :root,
and the CSS uses the variable as the mask of an icon: mask: var(--icon-search) center / contain no-repeat. The colour of an icon is the colour of the text (currentColor).
```
