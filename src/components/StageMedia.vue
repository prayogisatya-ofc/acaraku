<script setup>
import { computed, onWatcherCleanup, useTemplateRef, watch } from 'vue'
import { M, toast } from '../store'

const props = defineProps({ id: String, loop: Boolean, sound: Boolean })
const media = computed(() => M.get(props.id))
const video = useTemplateRef('video')

watch(
  video,
  (v) => {
    if (!v) return
    v.muted = !props.sound
    v.play().catch((e) => {
      if (e.name !== 'NotAllowedError' || v.muted) return
      v.muted = true
      v.play().catch(() => {})
      toast('Browser menahan suara video. Klik sekali di jendela Output, lalu RE-TAKE.')
    })
    onWatcherCleanup(() => {
      v.pause()
      v.removeAttribute('src')
    })
  },
  { flush: 'post' },
)
watch(() => props.sound, (on) => video.value && (video.value.muted = !on))
</script>

<template>
  <video v-if="media.blob.type.startsWith('video/')" ref="video" :key="media.url" :src="media.url" :loop playsinline />
  <img v-else :src="media.url" alt="" />
</template>
