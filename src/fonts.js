import { computed } from 'vue'
import greatVibes from '@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2'
import montserrat from '@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2'
import oswald from '@fontsource-variable/oswald/files/oswald-latin-wght-normal.woff2'
import playfair from '@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2'
import robotoSlab from '@fontsource-variable/roboto-slab/files/roboto-slab-latin-wght-normal.woff2'
import archivo from './assets/archivo.woff2'
import { M, choose, addMedia, toast } from './store'

// Font bawaan ikut tertanam di aplikasi, jadi tampil sama di semua komputer tanpa internet.
const BUILT_IN = {
  Archivo: archivo,
  Montserrat: montserrat,
  Oswald: oswald,
  'Playfair Display': playfair,
  'Roboto Slab': robotoSlab,
  'Great Vibes': greatVibes,
}
export const FONTS = Object.keys(BUILT_IN)

// Font yang diupload disimpan sebagai media, nama font-nya "font-" + id media.
const FILE = /\.(woff2?|ttf|otf)$/i
export const customFonts = computed(() => [...M].filter(([, m]) => FILE.test(m.name)).map(([id, m]) => ({ id, ...m })))
export const family = (font) => `"${M.has(font) ? 'font-' + font : font}", Archivo, Arial, sans-serif`

// Muat font ke satu jendela lebih dulu, supaya sudah siap saat cue-nya tayang.
function loadFont(doc, name, url) {
  if ([...doc.fonts].some((f) => f.family.replaceAll('"', '') === name)) return
  const face = new doc.defaultView.FontFace(name, `url("${new URL(url, location.href).href}")`, {
    weight: '100 900',
    stretch: '62% 125%',
  })
  doc.fonts.add(face)
  return face.load()
}
export const loadBuiltIn = (doc) =>
  Promise.allSettled(Object.entries(BUILT_IN).map(([name, url]) => loadFont(doc, name, url)))
export const loadCustom = (doc) => customFonts.value.forEach((f) => loadFont(doc, 'font-' + f.id, f.url)?.catch(() => {}))

export async function uploadFont() {
  const f = await choose('.woff2,.woff,.ttf,.otf')
  if (!f) return
  try {
    await new FontFace('test', await f.arrayBuffer()).load()
  } catch {
    return toast('File font ini tidak bisa dibaca. Pakai TTF, OTF, WOFF, atau WOFF2.')
  }
  return addMedia(f, f.name)
}
