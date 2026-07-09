<template>
  <div class="home">
    <header class="header">
      <h1 class="title">智能旅游助手</h1>
    </header>

    <div class="notice">
      <van-icon name="info-o" class="notice-icon" />
      <span>基于 AI 的智能景点介绍与行程规划系统</span>
    </div>

    <section class="card plan-card" ref="planCardRef">
      <h2 class="card-title">规划你的旅程</h2>
      <van-cell-group inset class="plan-form">
        <van-field
          v-model="formData.city"
          label="目的地"
          placeholder="请选择城市"
          readonly
          is-link
          input-align="right"
          @click="showCityPicker = true"
        />
        <van-field
          v-model="formData.budget"
          label="预算（元）"
          placeholder="请输入预算金额"
          type="number"
          input-align="right"
        />
        <van-field
          v-model="formData.days"
          label="天数"
          placeholder="请输入天数"
          type="number"
          input-align="right"
        />
      </van-cell-group>
      <van-button
        round
        block
        type="primary"
        size="large"
        class="plan-btn"
        @click="onPlan"
      >
        开始规划
      </van-button>
    </section>

    <section class="card shortcuts-card">
      <h2 class="card-title">快捷入口</h2>
      <div class="shortcuts">
        <div class="shortcut" @click="goChat">
          <van-icon name="chat-o" class="shortcut-icon" />
          <span class="shortcut-label">AI 对话</span>
        </div>
        <div class="shortcut" @click="goProfile">
          <van-icon name="user-o" class="shortcut-icon" />
          <span class="shortcut-label">我的</span>
        </div>
      </div>
    </section>

    <section class="card hot-card">
      <h2 class="card-title">热门目的地</h2>
      <div class="hot-list">
        <span
          v-for="city in hotDestinations"
          :key="city"
          class="hot-tag"
          :class="{ 'hot-tag-active': formData.city === city }"
          @click="selectDestination(city)"
        >
          {{ city }}
        </span>
      </div>
    </section>

    <section class="card map-section">
      <h2 class="card-title">地图选城市</h2>
      <div id="map-container" class="map-container"></div>
      <p class="map-tip">点击地图上的城市标记，自动填入目的地</p>
    </section>

    <van-popup v-model:show="showCityPicker" round position="bottom">
      <van-picker
        title="选择目的地"
        :columns="cityColumns"
        @confirm="onCityConfirm"
        @cancel="showCityPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const formData = reactive({
  city: '',
  budget: '',
  days: '',
})

let map = null
let markers = []

const showCityPicker = ref(false)
const planCardRef = ref(null)

const hotDestinations = [
  '北京', '上海', '广州', '深圳',
  '成都', '杭州', '西安', '重庆',
]

// 热门城市坐标（经度在前，纬度在后）
const cityCoordinates = [
  { name: '北京', position: [116.397428, 39.90923] },
  { name: '上海', position: [121.473701, 31.230416] },
  { name: '广州', position: [113.264385, 23.129112] },
  { name: '深圳', position: [114.057868, 22.543099] },
  { name: '成都', position: [104.065735, 30.659462] },
  { name: '杭州', position: [120.153576, 30.287459] },
  { name: '西安', position: [108.948024, 34.263161] },
  { name: '重庆', position: [106.504962, 29.533155] },
  { name: '南京', position: [118.767413, 32.041544] },
  { name: '武汉', position: [114.305393, 30.593099] },
  { name: '苏州', position: [120.619585, 31.29937] },
  { name: '长沙', position: [112.982279, 28.19409] },
  { name: '天津', position: [117.190091, 39.125596] },
  { name: '郑州', position: [113.625436, 34.7466] },
  { name: '济南', position: [117.000923, 36.675807] },
  { name: '青岛', position: [120.355173, 36.08282] },
  { name: '大连', position: [121.618622, 38.914001] },
  { name: '沈阳', position: [123.429096, 41.796767] },
  { name: '哈尔滨', position: [126.642464, 45.756967] },
  { name: '长春', position: [125.3245, 43.886841] },
  { name: '福州', position: [119.306239, 26.075302] },
  { name: '厦门', position: [118.089482, 24.479836] },
  { name: '南昌', position: [115.857957, 28.681455] },
  { name: '合肥', position: [117.283043, 31.861191] },
  { name: '昆明', position: [102.712251, 25.040609] },
  { name: '贵阳', position: [106.63015, 26.647661] },
  { name: '南宁', position: [108.320004, 22.82402] },
  { name: '桂林', position: [110.299121, 25.274215] },
  { name: '海口', position: [110.19989, 20.044002] },
  { name: '三亚', position: [109.51202, 18.252847] },
  { name: '丽江', position: [100.200786, 26.872108] },
  { name: '大理', position: [100.240013, 25.607902] },
  { name: '兰州', position: [103.823557, 36.058039] },
  { name: '乌鲁木齐', position: [87.617733, 43.792818] },
  { name: '拉萨', position: [91.132212, 29.660361] },
  { name: '呼和浩特', position: [111.751774, 40.842493] },
  { name: '太原', position: [112.548879, 37.87059] },
  { name: '石家庄', position: [114.502461, 38.045474] },
]

// 列表选择的城市数据
const cityColumns = cityCoordinates.map((c) => ({ text: c.name, value: c.name }))

function onPlan() {
  console.log('开始规划', { ...formData })
  if (!formData.city) {
    showToast('请选择目的地！')
    return
  }
  if (!formData.budget || formData.budget < 100) {
    showToast('预算不能少于100元！')
     return
  }
  if (!formData.days || formData.days < 1 || formData.days > 30) {
    showToast('天数需要在1-30天内！')
    return
  }
  // 校验通过，跳转到对话页并携带参数
  router.push({
    path: '/detail',
    query: {
      city: formData.city,
      budget: formData.budget,
      days: formData.days,
    },
  })
}

function showToast(message) {
  console.log(message)
}

function selectDestination(city) {
  formData.city = city
  scrollToPlanCard()
}

function onCityConfirm({ selectedOptions }) {
  formData.city = selectedOptions[0]?.text || ''
  showCityPicker.value = false
  scrollToPlanCard()
}

function scrollToPlanCard() {
  planCardRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function goChat() {
  router.push('/chat')
}

function goProfile() {
  router.push('/profile')
}

function initMap() {
  if (!window.AMap) return

  // 清除旧标记
  if (markers.length > 0) {
    markers.forEach((m) => m.setMap(null))
    markers = []
  }

  if (!map) {
    map = new window.AMap.Map('map-container', {
      zoom: 5,
      center: [105, 36],
      resizeEnable: true,
      mapStyle: 'amap://styles/normal',
    })
  } else {
    map.resize()
  }

  // 在每个城市位置放置可点击的标记
  cityCoordinates.forEach((item) => {
    const marker = new window.AMap.Marker({
      position: item.position,
      content: `<div class="city-pin">
        <svg viewBox="0 0 40 52" width="40" height="52">
          <path d="M20 2C10.06 2 2 9.5 2 18.7C2 31.3 20 50 20 50S38 31.3 38 18.7C38 9.5 29.94 2 20 2Z" fill="#e63946" stroke="#fff" stroke-width="1.5"/>
          <text x="20" y="22" fill="#fff" font-size="11" font-weight="500" text-anchor="middle" dominant-baseline="middle">${item.name}</text>
        </svg>
      </div>`,
      offset: new window.AMap.Pixel(-20, -48),
      zIndex: 10,
    })

    marker.on('click', () => {
      formData.city = item.name
      scrollToPlanCard()
    })

    marker.setMap(map)
    markers.push(marker)
  })
}

onMounted(() => {
  // 等待 AMap 全局加载完成
  if (window.AMap) {
    initMap()
  } else {
    const timer = setInterval(() => {
      if (window.AMap) {
        clearInterval(timer)
        initMap()
      }
    }, 200)
    // 10秒超时
    setTimeout(() => clearInterval(timer), 10000)
  }
})

onUnmounted(() => {
  if (map) {
    map.destroy()
    map = null
  }
})
</script>

<style scoped>
.home {
  padding: 16px;
  background: #f5f6fa;
  box-sizing: border-box;
}

.header {
  text-align: center;
  padding: 12px 0 16px;
}

.title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}

.notice {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  margin-bottom: 16px;
  background: #fffbe8;
  border-radius: 8px;
  color: #ed6a0c;
  font-size: 13px;
}

.notice-icon {
  font-size: 16px;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.card-title {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.plan-form {
  margin-bottom: 16px;
  --van-cell-active-color: transparent;
  --van-cell-background: transparent;
}

.plan-form :deep(.van-cell) {
  padding: 14px 0;
  background: transparent !important;
}

.plan-form :deep(.van-field__control),
.plan-form :deep(input),
.plan-form :deep(textarea) {
  background-color: transparent !important;
  -webkit-tap-highlight-color: transparent;
  outline: none;
}

/* 修复浏览器自动填充的蓝色/黄色背景 */
.plan-form :deep(input:-webkit-autofill),
.plan-form :deep(input:-webkit-autofill:hover),
.plan-form :deep(input:-webkit-autofill:focus),
.plan-form :deep(input:-webkit-autofill:active) {
  -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
  box-shadow: 0 0 0 1000px transparent inset !important;
  -webkit-text-fill-color: #323233 !important;
  transition: background-color 5000s ease-in-out 0s;
}

.plan-form :deep(.van-cell::after) {
  left: 0;
  right: 0;
}

.plan-form :deep(.van-field__label) {
  color: #323233;
  width: 80px;
}

.plan-btn {
  --van-button-primary-background: #3b82f6;
  --van-button-primary-border-color: #3b82f6;
  border-radius: 999px;
  font-size: 16px;
  font-weight: 500;
}

.shortcuts {
  display: flex;
  justify-content: space-around;
  gap: 12px;
}

.shortcut {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 0;
  cursor: pointer;
  background: #f7f8fa;
  border-radius: 12px;
}

.shortcut-icon {
  font-size: 28px;
  color: #323233;
}

.shortcut-label {
  font-size: 13px;
  color: #323233;
}

.hot-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.hot-tag {
  padding: 10px 0;
  background: #fff;
  border: 1px solid #ebedf0;
  border-radius: 6px;
  font-size: 14px;
  color: #323233;
  text-align: center;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}

.hot-tag:active {
  background: #f7f8fa;
}

.hot-tag-active {
  background: #3b82f6 !important;
  color: #fff !important;
  border-color: #3b82f6 !important;
}

.map-section {
  margin-bottom: 0;
}

.map-container {
  width: 100%;
  height: 250px;
  border-radius: 8px;
  overflow: hidden;
}

.map-tip {
  margin: 8px 0 0;
  text-align: center;
  font-size: 13px;
  color: #969799;
}
</style>

<style>
/* 地图标记点样式 - 全局（AMap 渲染在组件外） */
.city-pin {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.city-pin svg {
  display: block;
  filter: drop-shadow(0 2px 5px rgba(230, 57, 70, 0.35));
}
</style>
