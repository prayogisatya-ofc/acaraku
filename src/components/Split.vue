<script setup>
import { computed, useTemplateRef } from 'vue'
import { layout } from '../layout'

const props = defineProps({
  id: String,
  label: String,
  vertical: Boolean,
  keep: Boolean, // tetap berdampingan di layar sempit
  initial: { type: String, default: '50%' },
  minA: { type: Number, default: 0 },
  minB: { type: Number, default: 0 },
})
const root = useTemplateRef('root')
const size = computed(() => (layout[props.id] == null ? props.initial : layout[props.id] * 100 + '%'))

const measure = () => {
  const r = root.value.getBoundingClientRect()
  const a = root.value.firstElementChild.getBoundingClientRect()
  return props.vertical ? { start: r.top, total: r.height, a: a.height } : { start: r.left, total: r.width, a: a.width }
}
function resize(px, total) {
  layout[props.id] = Math.max(props.minA, Math.min(total - props.minB - 6, px)) / total
}
function drag(e) {
  if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
  const { start, total } = measure()
  resize((props.vertical ? e.clientY : e.clientX) - start - 3, total)
}
function nudge(e) {
  const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]
  if (!d) return
  e.preventDefault()
  e.stopPropagation()
  const { total, a } = measure()
  resize(a + d * 24, total)
}
</script>

<template>
  <div ref="root" class="split" :class="{ vertical, keep }" :style="{ '--size': size, '--min-a': minA + 'px', '--min-b': minB + 'px' }">
    <div class="pane"><slot name="a" /></div>
    <div
      class="bar"
      role="separator"
      tabindex="0"
      :aria-label="label"
      :aria-orientation="vertical ? 'horizontal' : 'vertical'"
      :aria-valuenow="Math.round((layout[id] ?? 0.5) * 100)"
      :title="label + ' (klik dua kali untuk reset)'"
      @pointerdown="$event.currentTarget.setPointerCapture($event.pointerId)"
      @pointermove="drag"
      @dblclick="delete layout[id]"
      @keydown="nudge"
    />
    <div class="pane"><slot name="b" /></div>
  </div>
</template>
