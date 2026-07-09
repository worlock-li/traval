// 高德地图安全密钥 - 必须在任何 AMap 脚本加载前设置
window._AMapSecurityConfig = {
  securityJsCode: '6cdb276f978331a1857d935962734de6',
}

import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
app.mount('#app')
