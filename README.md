# Axolotalk

A free, ad-free app that helps young children learn languages, with a pink axolotl named Lolo.
The first course is Spanish for English speakers: 48 words and 32 short sentences in 8 topics, with picture cards, games and, on the web version, speaking practice.
No ads, purchases or accounts. Progress stays on the device.

## Install

| Device | How |
| --- | --- |
| iPhone, iPad | Open the web version in Safari, tap Share, then **Add to Home Screen** |
| Android | Download `axolotalk-android.apk` from Releases and open it |
| Windows | `axolotalk-win.exe`. If SmartScreen appears: **More info**, then **Run anyway** |
| Mac | `axolotalk-mac.dmg`. The first time, allow it in System Settings > Privacy & Security > **Open Anyway** |
| Linux | `axolotalk-linux.AppImage` (make it executable) or `axolotalk-linux.deb` |

The warnings appear because the apps aren't signed with paid Apple or Microsoft certificates.
The app speaks with the device's own Spanish voice. If there isn't one, add it in the device's speech or language settings.

## Folders

- `web/`: the whole app. Open `web/index.html` to play it. Word lists are in `web/words.js`.
- `android/`: Android wrapper and `build.sh`. It asks for no permissions, not even internet.
- `desktop/`: Windows, Mac and Linux wrapper. `npm install && npm start`.
- `speech/`: speech recognition that runs on the device, for the speaking game.
- `site/`: pages that help parents find the app. `node site/build.mjs _site` builds them.
- `tools/`: makes the pictures, font file and icons, and plays through the app as a test.
- `.github/workflows/build.yml`: builds and tests everything, and releases it on each merge to `main`.
- `.github/workflows/pages.yml`: web version and website on GitHub Pages.

## Release

Merging to `main` publishes a release automatically, named `YYYY.MM.N`. N starts at 1 each month.
For Android updates to install over older copies, add two repository secrets:
`ANDROID_KEYSTORE_BASE64` (the key file in base64) and `ANDROID_KEYSTORE_PASSWORD`. Never commit the key.

## Web version

There is no server to run. GitHub Pages serves plain files built from this repository, which is also the only free
way onto iPhones and iPads. To turn it on once: Settings > Pages > Source: **GitHub Actions**.

Pictures: Fluent Emoji (MIT). Font: Fredoka (OFL). Full texts in `web/LICENSES.txt`. Lolo is an original drawing.
Code: MIT, see `LICENSE`.
