<script setup>
</script>

<template>
  <div class="app">
    <main class="content">
      <router-view />
    </main>
    <nav class="tab-bar">
      <router-link to="/" class="tab-item">
        <van-icon name="home-o" class="tab-icon" />
        <span class="tab-label">首页</span>
      </router-link>
      <router-link to="/chat" class="tab-item">
        <van-icon name="chat-o" class="tab-icon" />
        <span class="tab-label">对话</span>
      </router-link>
      <router-link to="/profile" class="tab-item">
        <van-icon name="user-o" class="tab-icon" />
        <span class="tab-label">我的</span>
      </router-link>
    </nav>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  position: relative;
}

.content {
  flex: 1;
  overflow-y: auto;
  background: #f5f6fa;
  padding-bottom: 56px;
}

.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 56px;
  border-top: 1px solid var(--border);
  background: var(--bg);
  z-index: 99;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: var(--text);
  text-decoration: none;
  font-size: 12px;
  flex: 1;
  height: 100%;
}

.tab-icon {
  font-size: 22px;
}

.tab-item.router-link-active {
  color: var(--accent);
}
</style>
