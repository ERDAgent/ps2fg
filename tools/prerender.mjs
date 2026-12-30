// Saves finished HTML for every address, plus the sitemap, robots.txt and the 404 page,
// after `vite build` and the server build. The web host has to try `<path>.html` before anything else,
// and answer 404.html with a 404 status when there is no such file.
// Usage: node tools/prerender.mjs [client folder] [server folder]
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [client = 'dist', server = 'node_modules/.tmp/prerender'] = process.argv.slice(2)
const { pagePaths, render, sitemapPaths, SITE_URL } = await import(pathToFileURL(resolve(server, 'entry-server.js')).href)
const template = await readFile(join(client, 'index.html'), 'utf8')
if (template.includes('data-landing')) throw new Error(`${client} already has its saved pages. Run the whole build again.`)

const escape = text => text.replace(/[&<>"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character])
function replaceOnce(text, pattern, replacement) {
  if (!pattern.test(text)) throw new Error(`index.html has nothing matching ${pattern}`)
  return text.replace(pattern, () => replacement)
}

const save = async (path, content) => {
  const file = join(client, path)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, content)
}

const sizes = []
for (const path of pagePaths) {
  const page = await render(path)
  const headings = page.html.match(/<h1[\s>]/g) ?? []
  if (headings.length !== 1) throw new Error(`${path} has ${headings.length} main headings`)
  const meta = (key, value, kind = 'property') => `<meta ${kind}="${key}" content="${escape(value)}" />`
  const head = [
    `<link rel="canonical" href="${escape(page.url)}" />`,
    meta('og:type', page.name ? 'article' : 'website'), meta('og:site_name', 'PS2FG'), meta('og:title', page.title), meta('og:description', page.description), meta('og:url', page.url),
    meta('og:image', page.image), ...(page.name ? [meta('og:image:alt', page.name)] : []),
    meta('twitter:card', page.wide ? 'summary_large_image' : 'summary', 'name'),
    ...(page.breadcrumbs.length ? [`<script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: page.breadcrumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: crumb.url })),
    }).replaceAll('<', '\\u003c')}</script>`] : []),
  ]
  let html = replaceOnce(template, /<title>.*?<\/title>/, `<title>${escape(page.title)}</title>\n    ${head.join('\n    ')}`)
  html = replaceOnce(html, /<meta name="description"[^>]*>/, meta('description', page.description, 'name'))
  html = replaceOnce(html, /<div id="app"><\/div>/, `<div id="app" data-landing="${path}">${page.html}</div>`)
  await save(`${path}.html`, html)
  // The home page is also what the bare domain opens.
  if (path === '/home') await save('index.html', html)
  sizes.push(html.length)
}

await save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths.map(path => `  <url><loc>${escape(SITE_URL + path)}</loc></url>`).join('\n')}
</urlset>
`)
await save('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

// The section moved, and its old address may still be linked.
await save('game-overview.html', `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><title>About the Game</title><link rel="canonical" href="${SITE_URL}/about-the-game" /><meta http-equiv="refresh" content="0; url=/about-the-game" /></head>
<body><a href="/about-the-game">About the Game</a></body></html>
`)

// Plain HTML with the site's styles: the app would send an unknown address somewhere else.
let missing = replaceOnce(template, /<script type="module"[^>]*><\/script>/, '')
missing = replaceOnce(missing, /<title>.*?<\/title>/, '<title>Page Not Found – PS2FG</title>\n    <meta name="robots" content="noindex" />')
missing = replaceOnce(missing, /<div id="app"><\/div>/, `<main class="not-found">
      <a href="/home"><img src="/media/logos/ps2fg-logo.svg" alt="PS2FG home" width="1168" height="622" /></a>
      <h1>Page Not Found</h1>
      <p>There’s no page at this address. Try one of these instead.</p>
      <ul>${[['/home', 'Home'], ['/characters', 'Characters'], ['/items', 'Items'], ['/recipes', 'Recipes'], ['/levels', 'Levels'], ['/enemies', 'Enemies'], ['/unlocks', 'Unlocks']].map(([path, name]) => `<li><a class="button button--ghost" href="${path}">${name}</a></li>`).join('')}</ul>
    </main>`)
await save('404.html', missing)

console.log(`${sizes.length} pages, ${Math.round(sizes.reduce((sum, size) => sum + size, 0) / 1024)} KB of HTML, largest ${Math.round(Math.max(...sizes) / 1024)} KB; ${sitemapPaths.length} in the sitemap`)
