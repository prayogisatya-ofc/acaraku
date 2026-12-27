<script setup>
// Transisi logo: layar tertutup penuh dulu, tampilan diganti di baliknya ('swap'), lalu dibuka ('done').
import { onMounted, useTemplateRef } from 'vue'
import { M, S, canvas } from '../store'
import StageMedia from './StageMedia.vue'

defineProps({ audible: Boolean })
const emit = defineEmits(['swap', 'done'])

const custom = M.has(S.stVid) ? S.stVid : null
const logo = M.get(S.logo)
const root = useTemplateRef('root')
const mark = useTemplateRef('mark')
const flash = useTemplateRef('flash')

let swapped = false
function swap() {
  if (swapped) return
  swapped = true
  emit('swap')
}
function finish() {
  swap()
  emit('done')
}

const { w: W, h: H } = canvas.value
const X = W + H / 2 + 440 // jarak agar bilah miring benar-benar di luar layar
const T = 2300
const E = 'cubic-bezier(.7,0,.2,1)'
const SLABS = [['s1', 0, 1530], ['s2', 90, 1460], ['s3', 180, 1390]]
const STREAKS = [[120, 560, 1200], [250, 700, 700], [790, 620, 900], [930, 760, 1500], [180, 1150, 600], [870, 1080, 1000]]

onMounted(() => {
  const o = root.value
  if (custom) {
    const v = o.querySelector('video')
    v.onended = v.onerror = finish
    v.ontimeupdate = () => v.currentTime >= S.stCut && swap()
    v.addEventListener('playing', () => v.ownerDocument.defaultView.setTimeout(swap, S.stCut * 1000), { once: true })
    return
  }
  const at = (x) => `translateX(${x}px) skewX(-18deg)`
  o.querySelectorAll('.slab').forEach((el, i) => {
    const [, a, b] = SLABS[i]
    el.animate(
      [
        { transform: at(-X), offset: 0, easing: E },
        { transform: at(-X), offset: a / T, easing: E },
        { transform: at(0), offset: (a + 520) / T, easing: 'linear' },
        { transform: at(0), offset: b / T, easing: E },
        { transform: at(X), offset: (b + 650) / T },
        { transform: at(X), offset: 1 },
      ],
      { duration: T, fill: 'both' },
    )
  })
  o.querySelectorAll('.streak').forEach((el, i) => {
    const [, delay, width] = STREAKS[i]
    el.animate([{ transform: at(-width - 300) }, { transform: at(W + 380) }], {
      duration: 520,
      delay,
      easing: 'cubic-bezier(.3,0,.4,1)',
      fill: 'both',
    })
  })
  const [echo, main] = mark.value.children
  mark.value.animate(
    [
      { transform: 'none', offset: 0 },
      { transform: 'none', offset: 1370 / T, easing: E },
      { transform: `translateX(${W + 680}px)`, offset: 2020 / T },
      { transform: `translateX(${W + 680}px)`, offset: 1 },
    ],
    { duration: T, fill: 'both' },
  )
  main.animate(
    [
      { transform: 'scale(3.2)', opacity: 0 },
      { transform: 'scale(.94)', opacity: 1, offset: 0.32 },
      { transform: 'scale(1.02)', offset: 0.5 },
      { transform: 'scale(1.07)', opacity: 1 },
    ],
    { duration: 900, delay: 560, easing: 'ease-out', fill: 'both' },
  )
  echo.animate([{ transform: 'scale(1)', opacity: 0.6 }, { transform: 'scale(1.9)', opacity: 0 }], {
    duration: 620,
    delay: 850,
    easing: 'ease-out',
    fill: 'forwards',
  })
  flash.value.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 380, delay: 840, easing: 'ease-out', fill: 'forwards' })
  // Jam pada jendela ini sendiri, supaya pergantian selalu terjadi saat layar tertutup.
  o.animate([{}, {}], { duration: 980 }).onfinish = swap
  o.animate([{}, {}], { duration: T }).onfinish = finish
})
</script>

<template>
  <div ref="root" class="sting">
    <StageMedia v-if="custom" :id="custom" :sound="audible && S.stSnd" />
    <template v-else>
      <div v-for="[c] in SLABS" :key="c" class="slab" :class="c" />
      <div v-for="[top, , width] in STREAKS" :key="top" class="streak" :style="{ top: (top / 1080) * 100 + '%', width: width + 'px' }" />
      <div ref="mark" class="mark">
        <template v-for="i in 2" :key="i">
          <img v-if="logo" :src="logo.url" alt="" :style="i === 1 && { opacity: 0 }" />
          <div v-else :style="i === 1 && { opacity: 0 }">{{ S.title }}</div>
        </template>
      </div>
      <div ref="flash" class="flash" />
    </template>
  </div>
</template>
