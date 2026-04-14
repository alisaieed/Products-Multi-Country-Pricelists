<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import api from '../../api'
import { getResourceConfig } from '../../lib/resourceConfigs'

const props = defineProps({
  resource: {
    type: String,
    required: true,
  },
})

const router = useRouter()
const route = useRoute()

const config = getResourceConfig(props.resource)
const items = ref([])
const loading = ref(true)
const error = ref('')

const activeFilter = computed(() => {
  if (props.resource !== 'products') return null

  const countryId = route.query.country_id
  if (countryId !== undefined && countryId !== null && String(countryId).trim() !== '') {
    return { type: 'country', id: String(countryId) }
  }

  const categoryId = route.query.category_id
  if (categoryId !== undefined && categoryId !== null && String(categoryId).trim() !== '') {
    return { type: 'category', id: String(categoryId) }
  }

  return null
})

const pageTitle = computed(() => {
  if (!activeFilter.value) return config.label
  if (activeFilter.value.type === 'country') return `${config.label} (Country #${activeFilter.value.id})`
  return `${config.label} (Category #${activeFilter.value.id})`
})

const columns = computed(() => {
  if (typeof config.columns === 'function') {
    return config.columns({ filter: activeFilter.value })
  }
  return config.columns
})

const resolveEndpoint = () => {
  if (props.resource !== 'products' || !activeFilter.value) return config.endpoint

  if (activeFilter.value.type === 'country') return `/products/country/${activeFilter.value.id}`
  if (activeFilter.value.type === 'category') return `/products/category/${activeFilter.value.id}`

  return config.endpoint
}

const loadItems = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get(resolveEndpoint())
    const rawItems = Array.isArray(response.data) ? response.data : response.data?.data || []

    if (props.resource === 'products' && activeFilter.value?.type === 'category') {
      items.value = rawItems.map((row) => ({
        id: row.product_id ?? row.id ?? null,
        name: row.product_name ?? row.name ?? null,
        countries: Array.isArray(row.countries)
          ? row.countries.map((country) => ({
              id: country.country_id ?? country.id ?? null,
              country_id: country.country_id ?? country.id ?? null,
              name: country.country_name ?? country.name ?? '',
              currency: country.currency ?? '',
              price: country.price ?? '',
            }))
          : [],
      }))
    } else {
      items.value = rawItems
    }
  } catch {
    error.value = `Failed to load ${config.label.toLowerCase()}.`
  } finally {
    loading.value = false
  }
}

const cellTone = (column, item) => {
  if (!column.tone) return ''
  return column.tone(item)
}

const rowClickable = computed(() => props.resource === 'countries' || props.resource === 'categories')

const onRowClick = (item) => {
  if (!rowClickable.value) return

  if (props.resource === 'countries') {
    router.push({ name: 'Products', query: { country_id: item.id } })
    return
  }

  if (props.resource === 'categories') {
    router.push({ name: 'Products', query: { category_id: item.id } })
  }
}

onMounted(loadItems)

watch(
  () => [props.resource, route.query.country_id, route.query.category_id],
  () => {
    if (props.resource !== 'products') return
    loadItems()
  }
)
</script>

<template>
  <section class="resource-page">
    <header class="page-header">
      <div>
        <h1>{{ pageTitle }}</h1>
        <p>Manage {{ config.label.toLowerCase() }} with create, edit, and delete actions.</p>
      </div>

      <RouterLink :to="`${config.routeBase}/create`" class="primary-button">
        Add {{ config.singular }}
      </RouterLink>
    </header>

    <div class="card">
      <div v-if="loading" class="state-message">Loading {{ config.label.toLowerCase() }}...</div>
      <div v-else-if="error" class="state-message error-message">{{ error }}</div>
      <div v-else-if="items.length === 0" class="state-message">{{ config.emptyMessage }}</div>
      <div v-else class="table-wrapper">
        <table class="resource-table">
          <thead>
            <tr>
              <th v-for="column in columns" :key="column.key">{{ column.label }}</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in items"
              :key="item.id"
              :class="{ clickable: rowClickable }"
              @click="onRowClick(item)"
            >
              <td
                v-for="column in columns"
                :key="column.key"
                :class="['cell', cellTone(column, item)]"
              >
                {{ column.value(item) }}
              </td>
              <td class="actions-cell">
                <RouterLink
                  :to="`${config.routeBase}/${item.id}/edit`"
                  class="secondary-button"
                  @click.stop
                >
                  Edit
                </RouterLink>
                <RouterLink
                  :to="`${config.routeBase}/${item.id}/delete`"
                  class="danger-link"
                  @click.stop
                >
                  Delete
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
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

.table-wrapper {
  overflow-x: auto;
}

.resource-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 880px;
}

.resource-table th,
.resource-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  vertical-align: top;
}

.resource-table th {
  color: #475569;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  background: #f8fafc;
}

.resource-table tbody tr:hover {
  background: #f8fbff;
}

.resource-table tbody tr.clickable {
  cursor: pointer;
}

.resource-table tbody tr.clickable .actions-cell {
  cursor: default;
}

.cell {
  color: #0f172a;
  word-break: break-word;
}

.cell.success {
  color: #166534;
  font-weight: 700;
}

.cell.muted {
  color: #64748b;
  font-weight: 600;
}

.actions-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.primary-button,
.secondary-button,
.danger-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 10px;
  font-weight: 600;
}

.primary-button {
  background: #2563eb;
  color: #ffffff;
}

.secondary-button {
  background: #eff6ff;
  color: #1d4ed8;
}

.danger-link {
  background: #fef2f2;
  color: #b91c1c;
}

.state-message {
  padding: 28px;
  color: #475569;
}

.error-message {
  color: #b91c1c;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
  }
}
</style>
