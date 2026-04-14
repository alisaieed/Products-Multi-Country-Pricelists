<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import api from '../../api'
import { getResourceConfig } from '../../lib/resourceConfigs'

const props = defineProps({
  resource: {
    type: String,
    required: true,
  },
  id: {
    type: [String, Number],
    required: true,
  },
})

const router = useRouter()
const config = getResourceConfig(props.resource)

const item = ref(null)
const loading = ref(true)
const deleting = ref(false)
const error = ref('')

const itemLabel = computed(() => (item.value ? config.describe(item.value) : `${config.singular} #${props.id}`))

const loadItem = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get(`${config.endpoint}/${props.id}`)
    item.value = response.data?.data || response.data
  } catch {
    error.value = `Failed to load ${config.singular.toLowerCase()} details.`
  } finally {
    loading.value = false
  }
}

const removeItem = async () => {
  deleting.value = true
  error.value = ''

  try {
    await api.delete(`${config.endpoint}/${props.id}`)
    router.push(config.routeBase)
  } catch (err) {
    error.value =
      err?.response?.data?.message || `Failed to delete ${config.singular.toLowerCase()}.`
  } finally {
    deleting.value = false
  }
}

onMounted(loadItem)
</script>

<template>
  <section class="resource-page">
    <header class="page-header">
      <div>
        <h1>Delete {{ config.singular }}</h1>
        <p>Review the record below before permanently deleting it.</p>
      </div>
      <RouterLink :to="config.routeBase" class="secondary-button">Back to {{ config.label }}</RouterLink>
    </header>

    <div class="card">
      <div v-if="loading" class="state-message">Loading record...</div>
      <div v-else class="delete-card">
        <div v-if="error" class="alert error-alert">{{ error }}</div>

        <p class="warning-text">
          You are about to delete <strong>{{ itemLabel }}</strong>.
        </p>
        <p class="subtext">This action cannot be undone.</p>

        <div class="actions">
          <button type="button" class="danger-button" :disabled="deleting" @click="removeItem">
            {{ deleting ? 'Deleting...' : `Delete ${config.singular}` }}
          </button>
          <RouterLink :to="config.routeBase" class="secondary-button">Cancel</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.resource-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-header h1 {
  margin: 0 0 6px;
  color: #0f172a;
  font-size: 28px;
  font-weight: 700;
}

.page-header p {
  margin: 0;
  color: #64748b;
}

.card {
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #ffffff;
}

.delete-card,
.state-message {
  padding: 24px;
}

.warning-text {
  margin: 0 0 8px;
  color: #0f172a;
  font-size: 18px;
}

.subtext {
  margin: 0 0 20px;
  color: #64748b;
}

.actions {
  display: flex;
  gap: 12px;
}

.danger-button,
.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  font-weight: 600;
}

.danger-button {
  background: #dc2626;
  color: #ffffff;
}

.secondary-button {
  background: #eff6ff;
  color: #1d4ed8;
}

.alert {
  margin-bottom: 18px;
  padding: 12px 14px;
  border-radius: 10px;
}

.error-alert {
  background: #fef2f2;
  color: #b91c1c;
}

@media (max-width: 768px) {
  .page-header,
  .actions {
    flex-direction: column;
  }
}
</style>
