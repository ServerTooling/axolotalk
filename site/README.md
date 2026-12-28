# Website for the app

Four plain pages plus a browser copy of the game. There is no server, database, analytics or cookies.

- `site.json`: the app's name, web address and Google Play link. Change the name here and every page follows.
- `pages/`: the words on each page.
- `pronunciation.json`: the say-it-like-this guide for each word. The build stops if a new word in the app has none.
- `assets/`: styles and pictures. If the app's screens change, retake the four `shot-*.jpg` pictures.
- `build.mjs`: run `node build.mjs OUT_DIR` (Node 22). The words and the game come from the app folder named in `site.json`, or in the `APP_WEB` environment variable.

Before going live, set `url` in `site.json` (or the `SITE_URL` environment variable). That turns on the sitemap, canonical links and share picture, which need a real address.
If the address has a folder in it (such as `name.github.io/repo`), search engines ignore the `robots.txt` there; submit the sitemap in
Google Search Console and Bing Webmaster Tools instead.
Set `googlePlayUrl` only once the app is really on Google Play. Check the answers in `pages/questions.html` whenever the app changes.
