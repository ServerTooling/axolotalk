# Axolotalk

A free, ad-free website that helps young children learn languages, with a pink axolotl named Lolo.
The first course is Spanish for English speakers: 120 words and 80 short sentences in 20 topics, plus 6 picture stories, with picture cards,
games and speaking practice. No ads, purchases or accounts. Progress stays on the device.

## Use it

Open the website in a browser on any phone, tablet or computer. There's nothing to install. To open it like an app,
add it to the home screen: in Safari, tap Share, then **Add to Home Screen**; in Chrome, open the menu and choose to
install it or add it to the home screen. After the first visit it also works offline.

The app speaks with the device's own Spanish voice. If there isn't one, add it in the device's speech or language
settings. The speaking game listens on the device, so a child's voice isn't sent or saved.

## Folders

- `web/`: the app. Open `web/index.html` to play it. Words and sentences are in `web/words.js`, and stories in `web/stories.js`.
- `speech/`: speech recognition that runs on the device, for the speaking game.
- `site/`: pages that help parents find the app. `node site/build.mjs _site` builds them.
- `tools/`: makes the pictures, font file and icons, and tests the app by playing through it and speaking to it.
- `.github/workflows/build.yml`: tests every pull request. Each merge to `main` puts the website live and tags a
  release named `YYYY.MM.N`, where N starts at 1 each month.

There is no server to run. GitHub Pages serves plain files built from this repository. To turn it on once in a new
repository: Settings > Pages > Source: **GitHub Actions**.

Pictures: Fluent Emoji (MIT). Font: Fredoka (OFL). Speech recognition: Vosk (Apache 2.0). Lolo is an original drawing.
Code: MIT, see `LICENSE`.
