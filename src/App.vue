<template>
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark">CS</span>
        <div>
          <p class="eyebrow">Laravel API / Vue UI</p>
          <h1>Catalog Studio</h1>
        </div>
      </div>

      <nav class="nav">
        <RouterLink to="/categories" class="nav-link">Categories</RouterLink>
        <RouterLink to="/products" class="nav-link">Products</RouterLink>
      </nav>

      <div class="sidebar-card">
        <p>Connects to</p>
        <strong>{{ apiBaseUrl }}</strong>
        <small>Set VITE_API_BASE_URL to your backend API root.</small>
      </div>
    </aside>

    <main class="content">
      <header class="hero">
        <div>
          <p class="eyebrow">Management console</p>
          <h2>Manage categories and products from one interface.</h2>
        </div>
        <div class="hero-badge">Live API CRUD</div>
      </header>

      <section class="panel">
        <RouterView />
      </section>
    </main>
  </div>
</template>

<script setup>
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
</script>
