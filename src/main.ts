import { createApp } from 'vue'
import App from './App.vue'
import { jumpToHashWhenSettled, vReveal } from './composables'
import './style.css'

createApp(App).directive('reveal', vReveal).mount('#app')
jumpToHashWhenSettled()
