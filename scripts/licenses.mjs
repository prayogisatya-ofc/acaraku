// Menyusun licenses/npm.txt dan licenses/rust.txt dari dependensi yang ikut di hasil build.
// Jalankan `npm run licenses` setiap kali dependensi berubah. Perlu Node.js dan Rust.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const NPM = [
  'vue', '@vue/runtime-dom', '@vue/runtime-core', '@vue/reactivity', '@vue/shared',
  '@tabler/icons-vue', '@tabler/icons', 'tailwindcss',
]
const TARGETS = ['x86_64-unknown-linux-gnu', 'x86_64-pc-windows-msvc']

const cargo = (...args) =>
  execFileSync('cargo', [...args, '--locked', '--manifest-path', 'src-tauri/Cargo.toml'], {
    encoding: 'utf8',
    maxBuffer: 2 ** 28,
  })

function texts(dir, license) {
  let files = readdirSync(dir, { withFileTypes: true })
    .filter((f) => f.isFile() && /^(licen[sc]e|copying|copyright|notice|unlicense)/i.test(f.name))
    .map((f) => f.name)
    .sort()
  // Untuk lisensi pilihan ("MIT OR Apache-2.0"), teks MIT saja sudah cukup.
  if (/\bMIT\b/.test(license) && !/\bAND\b/.test(license) && files.some((f) => /mit$|mit\./i.test(f)))
    files = files.filter((f) => /mit$|mit\.|copyright|notice/i.test(f))
  return files.map((f) => readFileSync(join(dir, f), 'utf8').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim())
}

// Paket dengan teks lisensi yang sama persis digabung supaya filenya tetap ringkas.
function write(file, intro, packages) {
  const groups = new Map()
  const missing = []
  for (const p of packages) {
    const line = `${p.name} ${p.version} (${p.license}) ${p.url}`
    const found = texts(p.dir, p.license)
    if (!found.length) missing.push(p.authors?.length ? `${line}\n  Pembuat: ${p.authors.join(', ')}` : line)
    for (const t of found) groups.set(t, [...(groups.get(t) ?? []), line])
  }
  const rule = '='.repeat(80)
  const parts = [intro]
  if (missing.length)
    parts.push(`Paket berikut tidak menyertakan file lisensi. Lisensinya sesuai yang tertulis di dalam kurung:\n\n${missing.join('\n')}`)
  for (const [text, lines] of groups) parts.push(`${lines.join('\n')}\n\n${text}`)
  writeFileSync(file, parts.join(`\n\n${rule}\n\n`) + '\n')
  console.log(`${file}: ${packages.length} paket, ${missing.length} tanpa file lisensi`)
  for (const m of missing) console.log('  ' + m.split('\n')[0])
}

write(
  'licenses/npm.txt',
  'Library JavaScript dan CSS yang disertakan di Acaraku.',
  NPM.map((name) => {
    const dir = join('node_modules', name)
    const { version, license } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    return { name, version, license, dir, url: `https://www.npmjs.com/package/${name}` }
  }),
)

const used = new Set()
for (const target of TARGETS)
  for (const line of cargo('tree', '-e', 'normal', '--target', target, '--prefix', 'none').split('\n')) {
    const [, name, version] = line.match(/^(\S+) v(\S+)/) ?? []
    if (name) used.add(`${name} ${version}`)
  }

write(
  'licenses/rust.txt',
  'Library Rust yang disertakan di aplikasi desktop Acaraku.\n' +
    'Kode sumber setiap library, termasuk yang berlisensi MPL-2.0, tersedia di alamat yang tercantum.',
  JSON.parse(cargo('metadata', '--format-version', '1')).packages
    .filter((p) => p.source && used.has(`${p.name} ${p.version}`))
    .map((p) => ({
      name: p.name,
      version: p.version,
      license: p.license ?? 'lihat teks lisensi',
      authors: p.authors,
      dir: dirname(p.manifest_path),
      url: `https://crates.io/crates/${p.name}/${p.version}`,
    }))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)),
)
