// Builds the website into the folder you name: node build.mjs OUT_DIR
// The app's name, web address and Google Play link are set once, in site.json.
import fs from 'node:fs';
import path from 'node:path';
const here = import.meta.dirname, out = process.argv[2];
if (!out) throw new Error('Usage: node build.mjs OUT_DIR');
const site = JSON.parse(fs.readFileSync(path.join(here, 'site.json'), 'utf8'));
const app = process.env.APP_WEB || path.resolve(here, site.app);
const base = (process.env.SITE_URL || site.url).replace(/\/+$/, '');
// GitHub Actions sets GITHUB_REPOSITORY, so the download link follows the repository if it moves.
const downloads = process.env.GITHUB_REPOSITORY ? `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/latest` : '';
const read = f => fs.readFileSync(path.join(here, f), 'utf8');

// Words and pictures come from the app, so the site and the app always match.
const { TOPICS, ART } = new Function(['words.js', 'art.js'].map(f => fs.readFileSync(path.join(app, f), 'utf8')).join('\n') + '\nreturn { TOPICS, ART };')();
const SAY = JSON.parse(read('pronunciation.json'));
const count = TOPICS.reduce((n, t) => n + t.words.length, 0);
const pic = id => `<svg viewBox="0 0 32 32" aria-hidden="true">${ART[id]}</svg>`;
const lolo = read('assets/lolo.svg'), flags = read('assets/flags.svg'), wave = read('assets/wave.svg');

const parts = {
  name: site.name, count, topicCount: TOPICS.length, lolo, flags, wave,
  topicTiles: TOPICS.map(t => `<li><a href="spanish-words-for-kids.html#${t.id}"><span class="pad" style="background:${t.color}">${pic(t.words[t.id === 'numbers' ? 2 : 0][0])}</span><b lang="es">${t.es}</b>${t.en}</a></li>`).join('\n'),
  topicLinks: TOPICS.map(t => `<a href="#${t.id}">${t.en}</a>`).join('\n'),
  wordSections: TOPICS.map(t => `<section class="topic" id="${t.id}" style="--c:${t.color}"><h2>${t.en} <span lang="es">${t.es}</span></h2><ul class="words">${t.words.map(([id, es, en]) => {
    if (!SAY[id]) throw new Error('No pronunciation for ' + id);
    return `<li>${pic(id)}<b lang="es">${es}</b><span>${en}</span><small>${SAY[id]}</small><button type="button" data-say="${es}" aria-label="Hear ${es}">Hear it</button></li>`; }).join('\n')}</ul></section>`).join('\n'),
  status: site.googlePlayUrl
    ? `<a class="btn white" href="${site.googlePlayUrl}">Get it on Google Play</a>`
    : '',
  installNote: site.googlePlayUrl
    ? 'The Android app is free on Google Play.'
    : downloads
      ? `Early versions for Android, Windows, Mac and Linux are <a href="${downloads}">free to download</a>. On an iPhone or iPad, add the browser version to your Home Screen.`
      : 'You can play in your browser now, with nothing to install.',
};
const fill = (s, extra = {}) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => { const v = extra[k] ?? parts[k]; if (v === undefined) throw new Error('Unknown {{' + k + '}}'); return v; });

const PAGES = [
  { file: 'index.html', nav: 'Home', title: '{{name}}: a free language app for kids, no ads', about: 'A free language app for young children with no ads, purchases or accounts. It starts with Spanish: {{count}} first words, taught with pictures and three small games.' },
  { file: 'spanish-words-for-kids.html', nav: '{{count}} Spanish words', title: '{{count}} first Spanish words for kids, with pictures', about: 'The first {{count}} Spanish words to teach a child, in {{topicCount}} topics, each with a picture, its English meaning, a say-it-like-this guide and a button to hear it.' },
  { file: 'teach-kids-spanish.html', nav: 'Teach at home', title: 'How to teach your child their first Spanish words', about: 'A simple way to teach a young child Spanish at home, even if you don’t speak it: six words a week, short games, and the sounds that English speakers trip on.', article: true },
  { file: 'questions.html', nav: 'Questions', title: 'Questions parents ask about {{name}}', about: 'Plain answers about {{name}}: what it costs, what it teaches, what it does with your child’s data, which devices it works on and what it can’t do yet.' },
];
const link = f => base + '/' + (f === 'index.html' ? '' : f);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'play'), { recursive: true });
for (const p of PAGES) {
  const title = fill(p.title), about = fill(p.about);
  const data = [];
  if (p.file === 'index.html') data.push({ '@type': 'WebSite', name: site.name, ...(base && { url: base + '/' }) },
    { '@type': 'SoftwareApplication', name: site.name, description: about, applicationCategory: 'EducationalApplication', operatingSystem: downloads ? 'Android, Windows, macOS, Linux, Web' : site.googlePlayUrl ? 'Android, Web' : 'Web', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, ...(base && { url: base + '/play/' }), ...(site.googlePlayUrl && { installUrl: site.googlePlayUrl }), ...(downloads && { downloadUrl: downloads }) });
  if (p.article) data.push({ '@type': 'Article', headline: title, description: about, dateModified: site.updated, author: { '@type': 'Organization', name: site.name, ...(base && { url: base + '/' }) }, ...(base && { image: base + '/share.png' }) });
  const head = [
    `<title>${title}</title>`, `<meta name="description" content="${about}">`,
    base && `<link rel="canonical" href="${link(p.file)}">`,
    `<meta property="og:type" content="${p.article ? 'article' : 'website'}">`, `<meta property="og:site_name" content="${site.name}">`,
    `<meta property="og:title" content="${title}">`, `<meta property="og:description" content="${about}">`,
    base && `<meta property="og:url" content="${link(p.file)}">\n<meta property="og:image" content="${base}/share.png">\n<meta name="twitter:card" content="summary_large_image">`,
    p.file === 'index.html' && `<meta name="claude:search" content="Website for ${site.name}, a free, ad-free language app for young children that starts with Spanish. Parents can see the word list, read a teaching guide and play the games. Bright yellow and teal lagoon look with a pink axolotl. An app landing page.">`,
    data.length && `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n');
  const nav = PAGES.map(q => `<a href="${q.file}"${q === p ? ' aria-current="page"' : ''}>${fill(q.nav)}</a>`).join('\n');
  fs.writeFileSync(path.join(out, p.file), fill(read('pages/layout.html'), { head, nav, body: fill(read('pages/' + p.file)) }));
}
for (const f of fs.readdirSync(app)) fs.copyFileSync(path.join(app, f), path.join(out, 'play', f));
fs.copyFileSync(path.join(app, 'font.css'), path.join(out, 'font.css'));
for (const f of ['site.css', 'icon.svg', ...fs.readdirSync(path.join(here, 'assets')).filter(f => /\.(png|jpg)$/.test(f))]) fs.copyFileSync(path.join(here, 'assets', f), path.join(out, f));
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`);
if (base) fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(p => `<url><loc>${link(p.file)}</loc><lastmod>${site.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${PAGES.length} pages for ${site.name} in ${out}${base ? '' : '. No web address set yet, so there is no sitemap and no canonical links.'}`);
