# Assets and brand

The code of this repository is free: you may use, change, and share it under the GNU Affero General Public License, version 3 or any later version (AGPL-3.0-or-later, the file [LICENSE](LICENSE)). It asks that whoever shares a changed version, or lets people use it through a network (a website, for example), gives them the source of the changes under the same license. That is the license of every file that is not named below.

This file says what the code license does **not** cover.

## The brand and the assets of the owner

These are not under the code license. They are shared under [Creative Commons Attribution-NonCommercial-NoDerivatives 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) (CC BY-NC-ND 4.0): you may copy and share them unchanged, with credit, and not for commercial use. You may not change them, and the license gives no right to the name as a trademark. The owner, and the one to credit, is Yuxie.

- the name of the brand and its logo (the pixel icon and the highlighted word), and the favicon of the main website;
- the favicon and the icon of each app made in this repository (`<app>/favicon.png`, and their cells in `assets/images/icons.webp`), except what the other sections say;
- the preview cards (`preview.png` of the main website and of every app, and `.github/social-preview.png`);
- the icon of the desktop app (`assets/tools/desktop/icons/icon.ico`), which is the favicon of the main website made bigger.

A fork or a copy that is yours must have its own name, logo, favicons, and images: the name and its highlighted word are written once, in `assets/data/data.js` (see RULES.md, Brand Name), and the files above are replaced.

## Made by others

These have the license of their makers, which is not ours to change.

- `artcraft/`: the ArtCraft apps, and their names, logos, and icons (also in `assets/images/icons.webp`). Each folder has its own LICENSE-MIT, LICENSE-APACHE, and NOTICE. The names and logos of ArtCraft are its trademarks.
- `muos/`: the desktop in the browser, made by others. This repository does not yet say its license: see its own files.
- `assets/images/splash.webp`: made from images by others, credited on the splash screen (the author and Civitai). The license of each image is the one its author chose and is not checked yet, so these images are not offered under any license here.
- `assets/fonts/`: Inter (Copyright 2016 The Inter Project Authors, https://github.com/rsms/inter) and JetBrains Mono (Copyright 2020 The JetBrains Mono Project Authors, https://github.com/JetBrains/JetBrainsMono), both under the SIL Open Font License 1.1 (https://openfontlicense.org). The text of the license is not in this repository yet.
- `assets/icons/icons.js`: the SVG icons. Their source is not written down yet. The icons `home`, `message`, `bookmark`, `share`, `bell`, `at`, and `pin` have the shapes of the icons house, message-circle, bookmark, share-2, bell, at-sign, and pin of Lucide (ISC license, https://lucide.dev).
- `studiomu/`: loads, when a video is compressed, mp4-muxer and webm-muxer (Copyright Vanilagy, MIT license) from jsDelivr; it loads Transformers.js (Hugging Face, Apache-2.0) and the models for the removal of the background and the upscaling in the same way. When audio is converted to MP3 it loads @breezystack/lamejs (a build of lamejs, LGPL-3.0, which is based on LAME), unchanged, from jsDelivr. Nothing of them is kept in this repository.

## Not done yet

- put the text of the SIL Open Font License in `assets/fonts/`;
- find the license of the splash images (or replace them), of `muos/`, and of the SVG icons, and write each one here.
