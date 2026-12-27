<script setup>
defineProps({ options: Object, label: String })
const model = defineModel({ type: String })
</script>

<template>
  <div role="group" :aria-label="label">
    <span class="label">{{ label }}</span>
    <div class="flex h-9 rounded border border-line bg-field p-0.5">
      <button
        v-for="(text, value) in options"
        :key="value"
        :aria-pressed="model === value"
        class="min-w-0 flex-auto cursor-pointer truncate rounded-sm px-1.5 text-[13px]"
        :class="model === value ? 'bg-hover font-semibold text-ink' : 'text-mute hover:text-ink'"
        @click="model = value"
      >
        {{ text }}
      </button>
    </div>
  </div>
</template>
