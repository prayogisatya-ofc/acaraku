import { ref, shallowRef } from 'vue'
import stageCss from './assets/stage.css?raw'
import { loadBuiltIn } from './fonts'
import { sceneMusic, playSlot, stopMusic } from './audio'
import { S, black, canvas, cur, isEdited, isLive, live, liveSince, now, programCue, sel, selectBy, toast } from './store'

const TAURI = window.__TAURI__ // hanya ada di aplikasi desktop

/* ---------- kendali tayangan ---------- */
export function take() {
  const s = cur.value
  if (!s) return
  const edited = isEdited.value
  const same = isLive.value
  const next = { ...s }
  if (next.type === 'mundur') {
    now.value = Date.now()
    next.end = edited && live.value.minutes === next.minutes ? live.value.end : now.value + next.minutes * 60000
  }
  if (!edited) sceneMusic(live.value, next)
  programCue.value = { scene: next, trans: edited ? 'fade' : next.trans, anim: !edited, fresh: black.value }
  live.value = next
  if (!edited) liveSince.value = Date.now()
  black.value = false
  if (!same) selectBy(1)
}
export function replay() {
  if (live.value) programCue.value = { scene: live.value }
}
function step(d) {
  const i = live.value ? S.scenes.findIndex((s) => s.id === live.value.id) : -1
  const s = S.scenes[i + d]
  if (!s) return
  sel.value = s.id
  take()
}

// Hotkey mati selama operator mengetik. Enter atau Esc di kolom teks mengaktifkannya lagi.
export const typing = ref(false)
const FIELDS = 'input:not([type=checkbox]),textarea,select'

function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
  if (e.target.closest?.(FIELDS)) {
    if (e.key === 'Escape' || (e.key === 'Enter' && e.target.tagName === 'INPUT')) e.target.blur()
    return
  }
  const once = {
    ' ': take,
    1: () => playSlot('musIn'),
    2: () => playSlot('musOut'),
    0: () => stopMusic(),
    PageDown: () => step(1),
    PageUp: () => step(-1),
    b: () => (black.value = !black.value),
  }[e.key.length === 1 ? e.key.toLowerCase() : e.key]
  const repeatable = { ArrowDown: () => selectBy(1), ArrowUp: () => selectBy(-1) }[e.key]
  if (!once && !repeatable) return
  e.preventDefault()
  if (repeatable) repeatable()
  else if (!e.repeat) once()
}

export function listenKeys(doc) {
  let pointer = false
  doc.addEventListener('pointerdown', () => (pointer = true), true)
  doc.addEventListener('keydown', () => (pointer = false), true)
  doc.addEventListener('keydown', onKey)
  // Spasi selalu berarti TAKE, bukan menekan tombol yang sedang fokus.
  doc.addEventListener('keyup', (e) => {
    if (e.key === ' ' && e.target.tagName === 'BUTTON' && !e.target.closest('dialog')) e.preventDefault()
  })
  // Setelah memakai slider atau dropdown dengan mouse, hotkey langsung bisa dipakai lagi.
  doc.addEventListener('change', (e) => {
    if (pointer && e.target.matches('select,input[type=range],input[type=color]')) e.target.blur()
  })
  if (TAURI) {
    // Cegah halaman termuat ulang tak sengaja lewat F5, Ctrl+R, atau menu klik kanan.
    doc.addEventListener('keydown', (e) => (e.key === 'F5' || (e.ctrlKey && e.key.toLowerCase() === 'r')) && e.preventDefault())
    doc.addEventListener('contextmenu', (e) => !e.target.closest('input,textarea') && e.preventDefault())
  }
  doc.addEventListener('focusin', (e) => (typing.value = e.target.matches(FIELDS)))
  doc.addEventListener('focusout', () => (typing.value = false))
}

/* ---------- jendela output ---------- */
export const outBox = shallowRef(null) // elemen di jendela proyektor, tujuan Teleport
let out = null

// Monitor dan jendela proyektor memakai gaya yang persis sama.
export function installStageCss(doc, extra = '') {
  const st = doc.createElement('style')
  st.textContent = stageCss + extra
  doc.head.append(st)
  return loadBuiltIn(doc)
}

export async function openOut() {
  if (out && !out.closed) return out.focus()
  outBox.value = null
  const { w, h } = canvas.value
  const k = Math.min(1280 / w, 720 / h)
  out = window.open('', '_blank', `popup,width=${Math.round(w * k)},height=${Math.round(h * k)}`)
  if (!out) return toast('Jendela diblokir browser. Izinkan pop-up untuk halaman ini, lalu klik lagi.')
  const d = out.document
  d.title = 'Output'
  const box = d.createElement('div')
  const hint = d.createElement('div')
  hint.id = 'hint'
  hint.textContent = 'Geser jendela ini ke proyektor, lalu klik dua kali untuk layar penuh'
  d.body.append(box, hint)
  d.addEventListener('dblclick', () => {
    hint.remove()
    if (TAURI) TAURI.core.invoke('toggle_output_fullscreen').then((on) => d.documentElement.classList.toggle('full', on))
    else if (d.fullscreenElement) d.exitFullscreen()
    else d.documentElement.requestFullscreen().catch(() => {})
  })
  listenKeys(d)
  // Jam ikut jendela proyektor, supaya hitung mundur tetap jalan walau jendela kendali diminimalkan.
  out.setInterval(() => (now.value = Date.now()), 250)
  await installStageCss(
    d,
    'html,body{margin:0;height:100%;background:#000;overflow:hidden}#hint{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:#fff;color:#111;font:600 20px/1.4 Archivo,Arial;padding:16px 22px;border-radius:8px;text-align:center;z-index:99}:fullscreen,.full{cursor:none}:fullscreen #hint{display:none}',
  )
  if (!out.closed) outBox.value = box
}

setInterval(() => {
  now.value = Date.now()
  if (outBox.value && out.closed) outBox.value = null
}, 250)
addEventListener('beforeunload', (e) => outBox.value && e.preventDefault())
addEventListener('pagehide', () => out?.close())
if (TAURI) {
  TAURI.window.getCurrentWindow().onCloseRequested((e) => {
    if (outBox.value && !confirm('Output masih terbuka. Tutup Acaraku dan hentikan tayangan?')) e.preventDefault()
  })
  window.onSaved = (ok) => toast(ok ? 'Tersimpan di folder Downloads.' : 'Gagal menyimpan file.')
}
