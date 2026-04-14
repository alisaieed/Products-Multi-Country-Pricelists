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
  mode: {
    type: String,
    required: true,
  },
  id: {
    type: [String, Number],
    default: null,
  },
})

const router = useRouter()
const config = getResourceConfig(props.resource)

const form = ref(config.createForm())
const loading = ref(props.mode === 'edit' || props.resource === 'products')
const saving = ref(false)
const error = ref('')
const validationErrors = ref({})
const countryOptions = ref([])

const isEditMode = computed(() => props.mode === 'edit')
const pageTitle = computed(() =>
  isEditMode.value ? `Edit ${config.singular}` : `Add ${config.singular}`,
)

const loadCountryOptions = async () => {
  if (props.resource !== 'products') return
  const response = await api.get('/countries')
  countryOptions.value = Array.isArray(response.data) ? response.data : response.data?.data || []
}

const loadRecord = async () => {
  if (!isEditMode.value) return
  const response = await api.get(`${config.endpoint}/${props.id}`)
  form.value = config.normalize(response.data?.data || response.data)
}

const loadPage = async () => {
  loading.value = true
  error.value = ''

  try {
    await loadCountryOptions()
    await loadRecord()
  } catch (err) {
    error.value = `Failed to load ${config.singular.toLowerCase()} details.`
  } finally {
    loading.value = false
  }
}

const fieldError = (name) => validationErrors.value[name]?.[0]

const addCountryPrice = () => {
  form.value.countries.push({
    local_id: `new-${Date.now()}-${form.value.countries.length}`,
    country_id: '',
    currency: '',
    price: '',
  })
}

const removeCountryPrice = (index) => {
  form.value.countries.splice(index, 1)
}

const applyCountryDefaults = (index) => {
  const entry = form.value.countries[index]
  const selected = countryOptions.value.find((country) => String(country.id) === String(entry.country_id))

  if (!selected) return

  entry.name = selected.name
  entry.code = selected.code
  if (!entry.currency) entry.currency = selected.currency || ''
}

const submit = async () => {
  saving.value = true
  error.value = ''
  validationErrors.value = {}

  try {
    const payload = config.serialize(form.value, { countries: countryOptions.value })

    if (isEditMode.value) {
      await api.put(`${config.endpoint}/${props.id}`, payload)
    } else {
      await api.post(config.endpoint, payload)
    }

    router.push(config.routeBase)
  } catch (err) {
    validationErrors.value = err?.response?.data?.errors || {}
    error.value =
      err?.response?.data?.message || `Unable to save ${config.singular.toLowerCase()}.`
  } finally {
    saving.value = false
  }
}

onMounted(loadPage)
</script>

<template>
  <section class="resource-page">
    <header class="page-header">
      <div>
        <h1>{{ pageTitle }}</h1>
        <p>Use the form below to {{ isEditMode ? 'update' : 'create' }} the {{ config.singular.toLowerCase() }}.</p>
      </div>

      <RouterLink :to="config.routeBase" class="secondary-button">Back to {{ config.label }}</RouterLink>
    </header>

    <div class="card">
      <div v-if="loading" class="state-message">Loading form...</div>
      <div v-else class="form-layout">
        <div v-if="error" class="alert error-alert">{{ error }}</div>

        <form class="resource-form" @submit.prevent="submit">
          <template v-if="resource === 'countries'">
            <label class="field">
              <span>Name</span>
              <input v-model="form.name" type="text" placeholder="Saudi Arabia" />
              <small v-if="fieldError('name')" class="field-error">{{ fieldError('name') }}</small>
            </label>

            <label class="field">
              <span>Code</span>
              <input v-model="form.code" type="text" placeholder="SA" />
              <small v-if="fieldError('code')" class="field-error">{{ fieldError('code') }}</small>
            </label>

            <label class="field">
              <span>Currency</span>
              <input v-model="form.currency" type="text" placeholder="SAR" />
              <small v-if="fieldError('currency')" class="field-error">{{ fieldError('currency') }}</small>
            </label>
          </template>

          <template v-else-if="resource === 'categories'">
            <label class="field">
              <span>Name</span>
              <input v-model="form.name" type="text" placeholder="Beverages" />
              <small v-if="fieldError('name')" class="field-error">{{ fieldError('name') }}</small>
            </label>

            <label class="field field-wide">
              <span>Description</span>
              <textarea v-model="form.description" rows="4" placeholder="Category description" />
              <small v-if="fieldError('description')" class="field-error">
                {{ fieldError('description') }}
              </small>
            </label>
          </template>

          <template v-else>
            <label class="field">
              <span>Tenant ID</span>
              <input v-model="form.tenant_id" type="number" min="1" />
              <small v-if="fieldError('tenant_id')" class="field-error">{{ fieldError('tenant_id') }}</small>
            </label>

            <label class="field">
              <span>Category ID</span>
              <input v-model="form.category_id" type="number" min="1" />
              <small v-if="fieldError('category_id')" class="field-error">{{ fieldError('category_id') }}</small>
            </label>

            <label class="field">
              <span>Sub Category ID</span>
              <input v-model="form.sub_category_id" type="number" min="1" />
            </label>

            <label class="field">
              <span>Units of Measure ID</span>
              <input v-model="form.units_of_measure_id" type="number" min="1" />
            </label>

            <label class="field">
              <span>SKU</span>
              <input v-model="form.sku" type="text" placeholder="SKU-10001" />
              <small v-if="fieldError('sku')" class="field-error">{{ fieldError('sku') }}</small>
            </label>

            <label class="field">
              <span>Barcode</span>
              <input v-model="form.barcode" type="text" placeholder="1234567890123" />
              <small v-if="fieldError('barcode')" class="field-error">{{ fieldError('barcode') }}</small>
            </label>

            <label class="field">
              <span>Name (EN)</span>
              <input v-model="form.name_en" type="text" placeholder="Mineral Water 1L" />
            </label>

            <label class="field">
              <span>Name (AR)</span>
              <input v-model="form.name_ar" type="text" placeholder="Arabic name" />
            </label>

            <label class="field field-wide">
              <span>Description (EN)</span>
              <textarea v-model="form.description_en" rows="3" placeholder="Pure bottled water" />
            </label>

            <label class="field field-wide">
              <span>Description (AR)</span>
              <textarea v-model="form.description_ar" rows="3" placeholder="Arabic description" />
            </label>

            <section class="pricing-section field-wide">
              <div class="section-head">
                <div>
                  <h2>Country Pricing</h2>
                  <p>Assign countries with their prices and currencies.</p>
                </div>
                <button type="button" class="secondary-button" @click="addCountryPrice">
                  Add Country Price
                </button>
              </div>

              <div v-if="form.countries.length" class="pricing-list">
                <div v-for="(country, index) in form.countries" :key="country.local_id" class="pricing-row">
                  <label class="field">
                    <span>Country</span>
                    <select v-model="country.country_id" @change="applyCountryDefaults(index)">
                      <option value="">Select country</option>
                      <option v-for="option in countryOptions" :key="option.id" :value="option.id">
                        {{ option.name }} ({{ option.code }})
                      </option>
                    </select>
                  </label>

                  <label class="field">
                    <span>Price</span>
                    <input v-model="country.price" type="number" min="0" step="0.01" />
                  </label>

                  <label class="field">
                    <span>Currency</span>
                    <input v-model="country.currency" type="text" placeholder="SAR" />
                  </label>

                  <button type="button" class="danger-link remove-button" @click="removeCountryPrice(index)">
                    Remove
                  </button>
                </div>
              </div>

              <div v-else class="empty-pricing">No country pricing rows added yet.</div>
            </section>
          </template>

          <label class="checkbox-field field-wide">
            <input v-model="form.is_active" type="checkbox" />
            <span>Active</span>
          </label>

          <div class="form-actions field-wide">
            <button type="submit" class="primary-button" :disabled="saving">
              {{ saving ? 'Saving...' : isEditMode ? `Update ${config.singular}` : `Create ${config.singular}` }}
            </button>
            <RouterLink :to="config.routeBase" class="secondary-button">Cancel</RouterLink>
          </div>
        </form>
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

.form-layout,
.state-message {
  padding: 24px;
}

.resource-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-wide {
  grid-column: 1 / -1;
}

.field span,
.section-head h2 {
  color: #0f172a;
  font-weight: 600;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #ffffff;
  color: #0f172a;
}

.field textarea {
  resize: vertical;
}

.checkbox-field {
  flex-direction: row;
  align-items: center;
}

.checkbox-field input {
  width: 18px;
  height: 18px;
}

.form-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.primary-button,
.secondary-button,
.danger-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  font-weight: 600;
}

.primary-button {
  background: #2563eb;
  color: #ffffff;
}

.primary-button:disabled {
  opacity: 0.7;
}

.secondary-button {
  background: #eff6ff;
  color: #1d4ed8;
}

.danger-link {
  background: #fef2f2;
  color: #b91c1c;
}

.pricing-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.section-head h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

.section-head p {
  margin: 0;
  color: #64748b;
}

.pricing-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pricing-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 12px;
  align-items: end;
  padding: 14px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.remove-button {
  min-height: 44px;
}

.empty-pricing {
  color: #64748b;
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

.field-error {
  color: #b91c1c;
  font-size: 12px;
}

@media (max-width: 900px) {
  .resource-form {
    grid-template-columns: 1fr;
  }

  .pricing-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-header,
  .section-head,
  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .form-layout,
  .state-message {
    padding: 18px;
  }
}
</style>
