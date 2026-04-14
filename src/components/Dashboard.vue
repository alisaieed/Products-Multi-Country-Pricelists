<template>
  <div class="dashboard">
    <aside class="sidebar">
      <div class="brand">
        <div>
          <h1>Price Lists Dashboard</h1>
          <p class="brand-label">Admin Panel</p>
        </div>
      </div>

      <nav class="nav-links">
        <router-link to="/products">Products</router-link>
        <router-link to="/countries">Countries</router-link>
        <router-link to="/categories">Categories</router-link>
      </nav>


    </aside>

    <section class="content-shell">
      <header class="topbar">
        <div>
          <h2>Catalog workspace</h2>
        </div>
      </header>

      <main class="content-panel">
        <router-view />
      </main>
    </section>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  min-height: 100vh;
  background: #f8fafc;
}

.sidebar {
  width: 250px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px 20px;
  background: #0f172a;
  color: #e2e8f0;
  border-right: 1px solid rgba(148, 163, 184, 0.18);
}

.brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.brand-label {
  margin: 0;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.4;
}

.brand h1 {
  margin: 0;
  color: #f8fafc;
  font-size: 22px;
  line-height: 1.2;
}

.nav-links {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nav-links a {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0 16px;
  border-radius: 10px;
  color: #cbd5e1;
  text-decoration: none;
  font-weight: 600;
  transition:
    background-color 0.18s ease,
    color 0.18s ease;
}

.nav-links a:hover {
  background: rgba(148, 163, 184, 0.14);
  color: #eff6ff;
}

.nav-links a.router-link-exact-active {
  background: #1e293b;
  color: #f8fafc;
}

.sidebar-note {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.sidebar-note p {
  margin: 0;
  color: #94a3b8;
  font-size: 14px;
  line-height: 1.6;
}

.content-shell {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 24px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 16px;
}

.topbar h2 {
  margin: 0;
  color: #0f172a;
  font-size: 28px;
  line-height: 1.1;
}

.topbar-text {
  max-width: 340px;
  margin: 0;
  color: #475569;
  line-height: 1.6;
  text-align: right;
}

.content-panel {
  flex: 1;
  padding: 24px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #ffffff;
}

@media (max-width: 960px) {
  .dashboard {
    flex-direction: column;
  }

  .sidebar {
    width: auto;
    border-right: 0;
    border-bottom: 1px solid rgba(148, 163, 184, 0.18);
  }

  .nav-links {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .content-shell {
    padding: 20px;
  }

  .topbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .topbar-text {
    max-width: none;
    text-align: left;
  }
}

@media (max-width: 640px) {
  .sidebar,
  .content-shell {
    padding: 16px;
  }

  .brand h1 {
    font-size: 20px;
  }

  .topbar h2 {
    font-size: 24px;
  }

  .content-panel {
    padding: 16px;
    border-radius: 12px;
  }
}
</style>
