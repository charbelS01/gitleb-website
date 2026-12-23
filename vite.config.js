import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readFileSync, rmSync, existsSync } from 'fs'
import { createHash } from 'crypto'

// Work that is finished but not public yet.
//   true  = shown
//   false = left out of every page and out of the build, screenshots included
// A page marks such a part with <!--@if held--> ... <!--@endif-->, and can give
// the wording to use meanwhile after an <!--@else-->.
// The held content itself is NOT in this repository (the repository is public):
// it lives in partials/held/ and public/work/held/, both git-ignored. Leave
// this off in any copy of the site that does not have those two folders.
const SHOW = {
  held: false,
}

// Shared page chrome lives in /partials and is pulled into each page with
// <!--@include name-->. Still plain HTML: this runs at dev and build time only.
function htmlPartials() {
  const dir = resolve(__dirname, 'partials')
  let outDir = ''
  let building = false

  const include = html => html.replace(/<!--\s*@include\s+([\w-]+(?:\/[\w-]+)*)\s*-->/g, (_, name) => {
    const file = resolve(dir, `${name}.html`)
    if (!existsSync(file)) {
      throw new Error(name.startsWith('held/')
        ? `partials/${name}.html is not in this copy of the site. Held work is kept out of the repository: set SHOW.held back to false in vite.config.js.`
        : `Missing partial: partials/${name}.html`)
    }
    return readFileSync(file, 'utf8')
  })

  // Switches are settled first, so an include inside a switched-off block is never read.
  const gate = html => html.replace(
    /<!--\s*@if\s+([\w-]+)\s*-->([\s\S]*?)(?:<!--\s*@else\s*-->([\s\S]*?))?<!--\s*@endif\s*-->/g,
    (_, name, shown, held = '') => {
      if (!(name in SHOW)) throw new Error(`Unknown switch "${name}" in an @if block. Add it to SHOW in vite.config.js.`)
      return SHOW[name] ? shown : held
    })

  return {
    name: 'gitleb-html-partials',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
      building = config.command === 'build'
    },
    transformIndexHtml: {
      order: 'pre',
      handler: html => gate(include(gate(html))),
    },
    // Screenshots of a switched-off part (public/work/<name>/) must not ship either.
    closeBundle() {
      if (!building) return
      for (const [name, shown] of Object.entries(SHOW)) {
        if (!shown) rmSync(resolve(outDir, 'work', name), { recursive: true, force: true })
      }
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(dir)) server.ws.send({ type: 'full-reload' })
    },
  }
}

// Content security policy, written into every built page. It lives in the page and
// not in the server's configuration because it lists the fingerprint of each inline
// script (the Meta Pixel and the black/white snippet in partials/head.html): change
// one of them and the next build updates the list by itself.
// A new outside service (analytics, a video, a map) must be added here first,
// otherwise the browser blocks it. Not used by `npm run dev`.
function contentSecurityPolicy() {
  return {
    name: 'gitleb-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
          .map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${inline.join(' ')} https://connect.facebook.net`,
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          "img-src 'self' data: https://www.facebook.com https://connect.facebook.net",
          "connect-src 'self' https://www.facebook.com https://connect.facebook.net",
          "frame-src https://www.facebook.com",
          "form-action 'self' https://www.facebook.com",
          "base-uri 'self'",
          "object-src 'none'",
        ].join('; ')
        return html.replace(/(<meta charset="UTF-8">)/i, `$1\n  <meta http-equiv="Content-Security-Policy" content="${policy}">`)
      },
    },
  }
}

export default defineConfig({
  root: '.',
  plugins: [htmlPartials(), contentSecurityPolicy()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main:     resolve(__dirname, 'index.html'),
        services: resolve(__dirname, 'services.html'),
        work:     resolve(__dirname, 'work.html'),
        about:    resolve(__dirname, 'about.html'),
        process:  resolve(__dirname, 'process.html'),
        contact:  resolve(__dirname, 'contact.html'),
        notfound: resolve(__dirname, '404.html'),
      },
    },
  },
  server: {
    port: 3000,
    open: false,
  },
  preview: {
    port: 4173,
  },
})
