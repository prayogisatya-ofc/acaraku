<script setup>
const props = defineProps({ min: Number, max: Number, step: Number })
const model = defineModel({ type: Number })

function commit(e) {
  if (e.target.value !== '') model.value = Math.min(props.max, Math.max(props.min, +e.target.value))
  e.target.value = model.value
}
</script>

<template>
  <input type="number" class="field w-19" :min :max :step :value="model" @change="commit" />
</template>
