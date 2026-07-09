<template>
  <div class="detail">
    <van-nav-bar
      title="行程规划详情"
      left-text="返回"
      left-arrow
      @click-left="goBack"
    />

    <!-- 规划信息卡片 -->
    <section class="info-card">
      <h2 class="info-title">规划信息</h2>
      <div class="info-row">
        <span class="info-label">目的地</span>
        <span class="info-value">{{ city }}</span>
      </div>
      <div class="info-row">
        <span class="info-label">预算</span>
        <span class="info-value">{{ budget }} 元</span>
      </div>
      <div class="info-row">
        <span class="info-label">天数</span>
        <span class="info-value">{{ days }} 天</span>
      </div>
    </section>

    <!-- 加载中 -->
    <section v-if="loading" class="loading-section">
      <div class="loading-scene">
        <!-- 飞机 + 航线动画 -->
        <div class="flight-path">
          <svg class="flight-svg" viewBox="0 0 200 120" width="200" height="120">
            <!-- 航线路径（虚线） -->
            <path
              d="M 20 90 Q 60 10 100 50 Q 140 90 180 30"
              fill="none"
              stroke="#e0e7ff"
              stroke-width="2"
              stroke-dasharray="6,4"
              class="route-line"
            />
            <!-- 起点 -->
            <circle cx="20" cy="90" r="4" fill="#3b82f6" opacity="0.4" />
            <!-- 终点 -->
            <circle cx="180" cy="30" r="5" fill="#ee0a24" />
          </svg>
          <!-- 飞机 -->
          <div class="plane">
            <span>✈️</span>
          </div>
        </div>

        <!-- 动态文字提示 -->
        <div class="loading-tips">
          <p class="loading-text">{{ loadingTexts[tipIndex] }}</p>
          <div class="dots">
            <span v-for="i in 3" :key="i" :class="{ active: dotIndex >= i }"></span>
          </div>
        </div>

        <!-- 城市标签 -->
        <div class="city-tag">
          <van-icon name="location-o" />
          {{ city }}
        </div>
      </div>
    </section>

    <!-- 错误提示 -->
    <van-empty v-else-if="error" image="error" description="加载失败，请稍后重试">
      <van-button type="primary" size="small" @click="fetchRecommend">重新获取</van-button>
    </van-empty>

    <!-- 结果展示 -->
    <template v-else-if="itinerary.length">
      <!-- 每日行程 -->
      <section
        v-for="day in itinerary"
        :key="day.day"
        class="day-card"
      >
        <div class="day-header" @click="toggleDay(day.day)">
          <div class="day-title">
            <span class="day-badge">DAY {{ day.day }}</span>
            <span class="day-date">{{ day.date }}</span>
          </div>
          <van-icon
            name="arrow-down"
            class="day-toggle-icon"
            :class="{ 'is-expanded': isExpanded(day.day) }"
          />
        </div>

        <div class="day-content" :class="{ 'is-expanded': isExpanded(day.day) }">
          <div class="day-content-inner">
            <div class="time-block">
              <div class="time-tag morning">上午</div>
              <div class="spot-name">{{ day.morning.spot }}</div>
              <div class="spot-meta">
                <span v-if="day.morning.duration">⏱ {{ day.morning.duration }}</span>
                <span v-if="day.morning.ticket">🎫 {{ day.morning.ticket }}</span>
              </div>
              <div v-if="day.morning.transportation" class="spot-transport">
                🚇 {{ day.morning.transportation }}
              </div>
              <div class="spot-desc">{{ day.morning.description }}</div>
            </div>

            <div class="time-block">
              <div class="time-tag afternoon">下午</div>
              <div class="spot-name">{{ day.afternoon.spot }}</div>
              <div class="spot-meta">
                <span v-if="day.afternoon.duration">⏱ {{ day.afternoon.duration }}</span>
                <span v-if="day.afternoon.ticket">🎫 {{ day.afternoon.ticket }}</span>
              </div>
              <div v-if="day.afternoon.transportation" class="spot-transport">
                🚇 {{ day.afternoon.transportation }}
              </div>
              <div class="spot-desc">{{ day.afternoon.description }}</div>
            </div>

            <div class="time-block">
              <div class="time-tag evening">晚上</div>
              <div class="spot-name">{{ day.evening.spot }}</div>
              <div class="spot-meta">
                <span v-if="day.evening.duration">⏱ {{ day.evening.duration }}</span>
                <span v-if="day.evening.ticket">🎫 {{ day.evening.ticket }}</span>
              </div>
              <div v-if="day.evening.transportation" class="spot-transport">
                🚇 {{ day.evening.transportation }}
              </div>
              <div class="spot-desc">{{ day.evening.description }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 预算明细 -->
      <section v-if="budgetBreakdown" class="budget-card">
        <h2 class="section-title">预算明细</h2>
        <div class="budget-row">
          <span>住宿</span>
          <span class="budget-amount">¥{{ budgetBreakdown.accommodation?.toLocaleString() }}</span>
        </div>
        <div class="budget-row">
          <span>餐饮</span>
          <span class="budget-amount">¥{{ budgetBreakdown.food?.toLocaleString() }}</span>
        </div>
        <div class="budget-row">
          <span>交通</span>
          <span class="budget-amount">¥{{ budgetBreakdown.transportation?.toLocaleString() }}</span>
        </div>
        <div class="budget-row">
          <span>门票</span>
          <span class="budget-amount">¥{{ budgetBreakdown.tickets?.toLocaleString() }}</span>
        </div>
        <div class="budget-row">
          <span>其他</span>
          <span class="budget-amount">¥{{ budgetBreakdown.other?.toLocaleString() }}</span>
        </div>
        <div class="budget-total">
          <span>总预算</span>
          <span class="budget-total-amount">¥{{ totalBudget?.toLocaleString() }}</span>
        </div>
      </section>

      <!-- 贴心提示 -->
      <section v-if="tips.length" class="tips-card">
        <h2 class="section-title">贴心提示</h2>
        <div v-for="(tip, i) in tips" :key="i" class="tip-item">
          <van-icon name="info-o" class="tip-icon" />
          <span>{{ tip }}</span>
        </div>
      </section>

      <!-- 注意事项 -->
      <section v-if="warnings.length" class="warning-card">
        <h2 class="section-title">注意事项</h2>
        <div v-for="(w, i) in warnings" :key="i" class="warning-item">
          <van-icon name="warning-o" class="warning-icon" />
          <span>{{ w }}</span>
        </div>
      </section>

      <!-- 咨询 AI 助手按钮 -->
      <div class="ai-assist-bar">
        <button class="ai-btn" @click="goChat">
          咨询 AI 助手
        </button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref, onMounted, onUnmounted } from 'vue'
import { showToast } from 'vant'
import { fetchTravelRecommend } from '../api/travel.js'
import './Detail.css'

const route = useRoute()
const router = useRouter()

const city = ref('')
const budget = ref('')
const days = ref('')
const loading = ref(true)
const error = ref(false)

const itinerary = ref([])
const budgetBreakdown = ref(null)
const totalBudget = ref(0)
const tips = ref([])
const warnings = ref([])

// ---- 每日行程折叠状态：默认第一天展开 ----
const expandedDays = ref(new Set([1]))

function isExpanded(day) {
  return expandedDays.value.has(day)
}

function toggleDay(day) {
  const next = new Set(expandedDays.value)
  if (next.has(day)) {
    next.delete(day)
  } else {
    next.add(day)
  }
  expandedDays.value = next
}

// ---- 加载动画状态 ----
const loadingTexts = [
  '正在为您规划行程',
  '查询热门景点信息',
  '计算最佳路线安排',
  '优化预算分配方案',
  '整理贴心出行提示',
]
const tipIndex = ref(0)
const dotIndex = ref(0)
let tipTimer = null
let dotTimer = null

onMounted(() => {
  city.value = route.query.city || ''
  budget.value = route.query.budget || ''
  days.value = route.query.days || ''
  if (city.value) {
    fetchRecommend()
  }
  tipTimer = setInterval(() => {
    tipIndex.value = (tipIndex.value + 1) % loadingTexts.length
  }, 2500)
  dotTimer = setInterval(() => {
    dotIndex.value = (dotIndex.value % 3) + 1
  }, 400)
})

onUnmounted(() => {
  clearInterval(tipTimer)
  clearInterval(dotTimer)
})

async function fetchRecommend() {
  loading.value = true
  error.value = false
  try {
    const result = await fetchTravelRecommend({
      city: city.value,
      budget: budget.value,
      days: days.value,
    })
    itinerary.value = result.dailyItinerary || []
    budgetBreakdown.value = result.budgetBreakdown || null
    totalBudget.value = result.totalBudget || 0
    tips.value = result.tips || []
    warnings.value = result.warnings || []
  } catch (e) {
    console.error('请求失败:', e)
    error.value = true
    showToast('请求失败：' + (e.message || '请检查网络'))
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.back()
}

function goChat() {
  router.push({
    path: '/chat',
    query: { city: city.value, budget: budget.value, days: days.value },
  })
}
</script>
