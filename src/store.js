import { computed, reactive, ref, shallowReactive, shallowRef, watch } from 'vue'

export const TYPES = { orang: 'Speaker', media: 'Media', judul: 'Title', mundur: 'Countdown' }
export const TRANSITIONS = { logo: 'Stinger', fade: 'Fade', geser: 'Slide', sapu: 'Wipe', cut: 'Cut' }

const uid = () => Math.random().toString(36).slice(2, 10)
// Gaya tiap teks disimpan sebagai <part>Font, <part>Size (persen dari ukuran default), dan <part>Color. Kosong berarti default.
const TEXT_PARTS = ['kicker', 'name', 'role', 'clock']
const TEXT_STYLE = Object.fromEntries(TEXT_PARTS.flatMap((p) => [[p + 'Font', ''], [p + 'Size', 100], [p + 'Color', '']]))
export const makeScene = (type, o = {}) => ({
  id: uid(),
  type,
  kicker: '',
  name: '',
  role: '',
  photo: null,
  frame: 'kotak',
  pos: 'kiri',
  anim: 'tirai',
  trans: 'fade',
  bg: 'kawung',
  bgMedia: null,
  shade: 35,
  media: null,
  fit: 'cover',
  sound: true,
  loop: false,
  minutes: 5,
  mus: 'auto',
  musLoop: false,
  ...TEXT_STYLE,
  ...o,
})

export const S = reactive({
  title: 'Acara baru',
  outW: 1920,
  outH: 1080,
  base: '#0c3a4a',
  accent: '#f5a524',
  runOn: false,
  runText: 'Selamat datang. Mohon ponsel dalam mode senyap.',
  logoOn: false,
  logo: null,
  musIn: 'b:megah',
  musOut: 'b:lembut',
  musLen: 20,
  vol: 80,
  stVid: null,
  stCut: 1,
  stSnd: true,
  scenes: [
    makeScene('mundur', { kicker: 'Acara segera dimulai', bg: 'sinar', minutes: 10 }),
    makeScene('judul', { kicker: 'Selamat datang', name: 'Nama Acara Anda', role: 'Tempat dan tanggal acara', bg: 'sorot' }),
    makeScene('orang', { kicker: 'Sambutan', name: 'Nama Ketua Panitia', role: 'Ketua Panitia', trans: 'logo' }),
    makeScene('orang', { kicker: 'Narasumber', name: 'Nama Narasumber', role: 'Jabatan, nama instansi', pos: 'kanan', anim: 'geser', trans: 'logo' }),
    makeScene('judul', { kicker: 'Sampai jumpa', name: 'Terima Kasih', bg: 'sinar' }),
  ],
})
// Kanvas panggung mengikuti rasio output. Satuannya tetap, jadi ukuran teks dan foto konsisten di semua layar.
export const canvas = computed(() => {
  const ratio = S.outW / S.outH
  if (ratio < 1.2) return { w: 1200, h: 1200 / ratio, portrait: true }
  return ratio < 16 / 9 ? { w: 1920, h: 1920 / ratio } : { w: 1080 * ratio, h: 1080 }
})
export const M = shallowReactive(new Map()) // id -> {blob, url, name}

export const sel = ref(S.scenes[0].id)
export const cur = computed(() => S.scenes.find((s) => s.id === sel.value))
export const live = shallowRef(null) // salinan tampilan yang sedang tayang
export const liveSince = ref(0)
export const black = ref(false)
export const now = ref(Date.now())

// Cue memerintahkan Stage menampilkan sesuatu: {scene, trans, anim, fresh}
export const previewCue = shallowRef(null)
export const programCue = shallowRef(null)

export const isLive = computed(() => !!live.value && live.value.id === sel.value)
export const isEdited = computed(() => {
  if (!isLive.value || !cur.value) return false
  const { end, ...shown } = live.value
  return JSON.stringify(shown) !== JSON.stringify(cur.value)
})
export function formatTime(ms) {
  const t = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(t / 3600)
  const two = (n) => String(n).padStart(2, '0')
  return (h ? h + ':' : '') + two(Math.floor((t % 3600) / 60)) + ':' + two(t % 60)
}
export const label = (s) => s.name.trim() || s.kicker.trim() || M.get(s.media)?.name || TYPES[s.type]

watch(cur, (s) => (previewCue.value = s ? { scene: s } : null), { immediate: true })

/* ---------- pemberitahuan ---------- */
export const toastMsg = shallowRef(null) // {text, undo}
let toastTimer
export function toast(text, undo) {
  toastMsg.value = { text, undo }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toastMsg.value = null), 6000)
}

/* ---------- susunan acara ---------- */
export function addScenes(list) {
  S.scenes.splice(S.scenes.findIndex((s) => s.id === sel.value) + 1 || S.scenes.length, 0, ...list)
  sel.value = list[0].id
}
export function duplicateScene(s) {
  const copy = { ...s, id: uid() }
  S.scenes.splice(S.scenes.indexOf(s) + 1, 0, copy)
  sel.value = copy.id
}
export function removeScene(s) {
  const i = S.scenes.indexOf(s)
  S.scenes.splice(i, 1)
  sel.value = (S.scenes[i] || S.scenes[i - 1])?.id
  toast(`"${label(s)}" dihapus.`, () => {
    S.scenes.splice(i, 0, s)
    sel.value = s.id
  })
}
export function applyTextStyle(from) {
  const targets = S.scenes.filter((s) => s.type === from.type)
  const pick = (s) => Object.fromEntries(Object.keys(TEXT_STYLE).map((k) => [k, s[k]]))
  const before = targets.map((s) => [s, pick(s)])
  targets.forEach((s) => Object.assign(s, pick(from)))
  toast(`Text style diterapkan ke semua cue ${TYPES[from.type]}.`, () => before.forEach(([s, style]) => Object.assign(s, style)))
}
export function moveScene(from, to) {
  const [s] = S.scenes.splice(from, 1)
  S.scenes.splice(to, 0, s)
}
export function selectBy(d) {
  const s = S.scenes[S.scenes.findIndex((s) => s.id === sel.value) + d]
  if (s) sel.value = s.id
}

/* ---------- penyimpanan ---------- */
let db = null
const openDb = () =>
  new Promise((resolve) => {
    const q = indexedDB.open('kendali-acara', 1)
    q.onupgradeneeded = () => {
      q.result.createObjectStore('media')
      q.result.createObjectStore('state')
    }
    q.onsuccess = () => resolve(q.result)
    q.onerror = () => resolve(null)
  })
const dbDo = (store, mode, fn) =>
  new Promise((resolve, reject) => {
    if (!db) return resolve()
    const t = db.transaction(store, mode)
    const q = fn(t.objectStore(store))
    t.oncomplete = () => resolve(q.result)
    t.onerror = t.onabort = () => reject(t.error)
  })

const plainState = () => JSON.parse(JSON.stringify(S))
const usedMedia = () =>
  new Set([S.logo, S.stVid, S.musIn, S.musOut, ...S.scenes.flatMap((s) => [s.photo, s.media, s.bgMedia, s.mus, ...TEXT_PARTS.map((p) => s[p + 'Font'])])])

export async function addMedia(blob, name, id = uid()) {
  M.set(id, { blob, name, url: URL.createObjectURL(blob) })
  try {
    await dbDo('media', 'readwrite', (s) => s.put({ blob, name }, id))
  } catch {
    toast('Storage browser penuh. Klik "Save" supaya media ini tidak hilang.')
  }
  return id
}

function applyState(st) {
  // File lama belum menyimpan ukuran output, isinya dibuat untuk 1920x1080.
  Object.assign(S, { outW: 1920, outH: 1080 }, st, { scenes: st.scenes.map((s) => ({ ...makeScene(s.type), ...s })) })
  sel.value = S.scenes[0]?.id
}

export async function loadStore() {
  db = await openDb()
  try {
    const st = await dbDo('state', 'readonly', (s) => s.get('s'))
    if (st) {
      const ids = await dbDo('media', 'readonly', (s) => s.getAllKeys())
      const items = await dbDo('media', 'readonly', (s) => s.getAll())
      ids.forEach((id, i) => M.set(id, { ...items[i], url: URL.createObjectURL(items[i].blob) }))
      applyState(st)
      const used = usedMedia()
      for (const id of ids)
        if (!used.has(id)) {
          M.delete(id)
          dbDo('media', 'readwrite', (s) => s.delete(id))
        }
    }
  } catch (e) {
    console.error(e)
  }
  navigator.storage?.persist?.()

  let timer
  watch(
    S,
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => dbDo('state', 'readwrite', (s) => s.put(plainState(), 's')).catch(console.error), 250)
    },
    { deep: true },
  )
}

/* ---------- file acara: panjang JSON (12 digit) + JSON + isi media ---------- */
export function saveFile() {
  const items = [...usedMedia()].filter((id) => M.has(id)).map((id) => ({ id, ...M.get(id) }))
  const head = new Blob([
    JSON.stringify({
      app: 'kendali-acara',
      state: S,
      media: items.map(({ id, name, blob }) => ({ id, name, type: blob.type, size: blob.size })),
    }),
  ])
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([String(head.size).padStart(12, '0'), head, ...items.map((m) => m.blob)]))
  a.download = (S.title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'acara') + '.acara'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}

export async function openFile() {
  const f = await choose('.acara')
  if (!f) return
  try {
    let p = 12 + Number(await f.slice(0, 12).text())
    const head = JSON.parse(await f.slice(12, p).text())
    if (head.app !== 'kendali-acara' || !Array.isArray(head.state.scenes)) throw new Error('bukan file acara')
    if (p + head.media.reduce((n, m) => n + m.size, 0) > f.size) throw new Error('file terpotong')
    for (const m of head.media) {
      await addMedia(new Blob([f.slice(p, p + m.size)], { type: m.type }), m.name, m.id)
      p += m.size
    }
    applyState(head.state)
  } catch (e) {
    console.error(e)
    toast('File ini bukan show file (.acara) yang valid.')
  }
}

export const choose = (accept) =>
  new Promise((resolve) => {
    const f = document.createElement('input')
    f.type = 'file'
    f.accept = accept
    f.onchange = () => resolve(f.files[0])
    f.oncancel = () => resolve(null)
    f.click()
  })
export async function chooseMedia(accept) {
  const f = await choose(accept)
  return f && addMedia(f, f.name)
}
