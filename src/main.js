import { createApp } from 'vue'
import App from './App.vue'
import { warmUp } from './audio'
import { installStageCss } from './show'
import { loadStore } from './store'
import './style.css'

await Promise.all([loadStore(), installStageCss(document)])
createApp(App).mount('#app')
warmUp()
