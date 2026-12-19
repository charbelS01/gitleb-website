import { defineConfig } from 'vite'
import { resolve } from 'path'
import { readFileSync, rmSync, existsSync } from 'fs'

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

export default defineConfig({
  root: '.',
  plugins: [htmlPartials()],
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
