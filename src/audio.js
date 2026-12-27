import { ref, watch } from 'vue'
import { M, S, toast } from './store'
import { whoosh } from './whoosh'
import lembut from './assets/music/lembut.mp3'
import megah from './assets/music/megah.mp3'
import semangat from './assets/music/semangat.mp3'

// Musik built-in, dibuat dengan ElevenLabs Music.
const FILES = { megah, semangat, lembut }
export const TUNES = { megah: 'Megah', semangat: 'Semangat', lembut: 'Lembut' }
export const SLOTS = { musIn: 'Entrance music', musOut: 'Exit music' }
export const playing = ref('') // nama musik yang sedang bunyi

async function decode(id) {
  const file = id.startsWith('b:') ? await fetch(FILES[id.slice(2)]) : M.get(id).blob
  return new OfflineAudioContext(2, 1, 44100).decodeAudioData(await file.arrayBuffer())
}
// Detik bunyi pertama, supaya musik langsung terdengar saat TAKE tanpa jeda hening di awal file.
const firstSound = (buffer) => Math.max(0, buffer.getChannelData(0).findIndex((x) => Math.abs(x) > 0.01)) / buffer.sampleRate

const buffers = new Map()
function getBuffer(id) {
  if (!buffers.has(id)) {
    const p = id === 'whoosh' ? whoosh() : decode(id)
    p.catch(() => buffers.delete(id))
    buffers.set(id, p)
  }
  return buffers.get(id)
}
export const checkMusic = (id) => getBuffer(id).catch(() => toast('File audio ini tidak bisa diputar. Coba MP3 atau WAV.'))

// Siapkan semua musik di awal supaya langsung bunyi saat ditayangkan.
export async function warmUp() {
  for (const id of new Set(['whoosh', S.musIn, S.musOut, ...S.scenes.map((s) => s.mus)]))
    if (id === 'whoosh' || id.startsWith('b:') || M.has(id)) await getBuffer(id).catch(() => {})
}

let ctx = null
let master = null
const gain = () => (S.vol / 100) ** 2
function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = gain()
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}
watch(() => S.vol, () => master?.gain.setTargetAtTime(gain(), ctx.currentTime, 0.05))

let current = null
let token = 0
export function stopMusic(fade = 1.2) {
  token++
  if (current) {
    const t = ctx.currentTime
    current.g.gain.cancelScheduledValues(t)
    current.g.gain.setTargetAtTime(0, t, fade / 4)
    current.src.stop(t + fade * 1.5)
    current = null
  }
  playing.value = ''
}

async function playMusic(id, name, { loop = false, max = 0, delay = 0 } = {}) {
  stopMusic(0.8)
  if (!id || (!id.startsWith('b:') && !M.has(id))) return
  const mine = token
  const A = audio()
  const start = A.currentTime + delay
  const buffer = await checkMusic(id)
  if (!buffer || mine !== token) return
  const src = A.createBufferSource()
  const g = A.createGain()
  const t = Math.max(start, A.currentTime)
  src.buffer = buffer
  src.loop = loop
  src.connect(g).connect(master)
  const skip = firstSound(buffer)
  src.loopStart = skip
  src.loopEnd = buffer.duration
  src.start(t, skip)
  if (max && buffer.duration - skip > max) {
    g.gain.setValueAtTime(1, t + max)
    g.gain.linearRampToValueAtTime(0, t + max + 2.5)
    src.stop(t + max + 2.6)
  }
  const me = (current = { src, g })
  src.onended = () => {
    if (current !== me) return
    current = null
    playing.value = ''
  }
  playing.value = name
}

export const playSlot = (slot, delay = 0) =>
  playMusic(S[slot], SLOTS[slot].toLowerCase(), { max: S.musLen, delay })

export async function stingSound() {
  if (!S.stSnd || S.stVid) return
  const A = audio()
  const t = A.currentTime
  const buffer = await getBuffer('whoosh')
  const late = A.currentTime - t
  if (late > 0.4) return
  const src = A.createBufferSource()
  src.buffer = buffer
  src.connect(master)
  src.start(0, late)
}

export function sceneMusic(prev, next) {
  const delay = next.trans === 'logo' ? (S.stVid ? S.stCut : 0.85) : 0
  if (next.trans === 'logo') stingSound()
  if (!['auto', 'none'].includes(next.mus)) playMusic(next.mus, 'music cue', { loop: next.musLoop, delay })
  else if (next.mus === 'auto' && next.type === 'orang') playSlot('musIn', delay)
  else if (next.mus === 'auto' && next.type !== 'media' && prev?.type === 'orang' && prev.id !== next.id) playSlot('musOut', delay)
  else stopMusic()
}
