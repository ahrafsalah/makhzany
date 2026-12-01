import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import { VueQueryPlugin, QueryClient } from "@tanstack/vue-query"

import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { ar } from 'vuetify/locale'
import {vFocus} from './directives/focus'


import "./style.css"

const app = createApp(App)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
})
const vuetify = createVuetify({
  components,
  directives,
  locale: {
    locale: 'ar',
    fallback: 'ar',
    messages: { ar }
  }
})

app.use(createPinia())
app.use(VueQueryPlugin, { queryClient })
app.use(vuetify)
app.directive('focus', vFocus)
app.use(router)

app.mount('#app')