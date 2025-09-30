import '@mdi/fonts/css/materialdesignicons.css'
import 'veutify/styles'
import { createVuetify } from 'vuetify'

export default defineNuxtPlugin((nuxtApp)) => {
    const vuetify = createVuetify({
        //
    })
    useNuxtApp.vueApp.use(vuetify)
}