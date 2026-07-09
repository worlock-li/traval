/**
 * 旅游行程推荐 API
 * 封装后端接口调用逻辑
 */

/**
 * 获取行程推荐规划
 * @param {Object} params - 请求参数
 * @param {string} params.city   - 目的地城市
 * @param {number} params.budget - 预算（元）
 * @param {number} params.days   - 天数
 * @returns {Promise<Object>} 解析后的业务数据 { dailyItinerary, budgetBreakdown, totalBudget, tips, warnings }
 */
export async function fetchTravelRecommend({ city, budget, days }) {
  const res = await fetch('/api/travel/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      city,
      budget: Number(budget),
      days: Number(days),
    }),
  })

  const data = await res.json()

  if (data.success === false) {
    throw new Error(data.message || '请求失败')
  }

  // API 返回 { success, code, message, data: {...} }
  // 实际业务数据在 .data 里
  return data.data || data
}
