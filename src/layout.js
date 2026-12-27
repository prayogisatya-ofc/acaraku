import { reactive, watch } from 'vue'

// Porsi panel pertama (0-1) tiap Split yang pernah digeser operator. Kosong berarti ukuran bawaan.
const KEY = 'kendali-acara-layout'
export const layout = reactive(JSON.parse(localStorage.getItem(KEY) || '{}'))
watch(layout, () => localStorage.setItem(KEY, JSON.stringify(layout)))

export const resetLayout = () => Object.keys(layout).forEach((k) => delete layout[k])
