const boolValue = (value, fallback = true) => {
  if (value === undefined || value === null) return fallback
  return Boolean(value)
}

const numberOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null
  const parsed = Number(value)
  return Number.isNaN(parsed) ? null : parsed
}

const localizedValue = (value, fallback = '') => {
  if (!value) return fallback
  if (typeof value === 'string') return value
  return value.en || value.ar || Object.values(value)[0] || fallback
}

const productCountrySummary = (countries = []) => {
  if (!countries.length) return 'No country pricing'

  return countries
    .map((country) => `${country.name || country.code || 'Country'}: ${country.price ?? '-'} ${country.currency || ''}`.trim())
    .join(' | ')
}

export const resourceConfigs = {
  countries: {
    key: 'countries',
    label: 'Countries',
    singular: 'Country',
    endpoint: '/countries',
    routeBase: '/countries',
    emptyMessage: 'No countries found.',
    createForm: () => ({
      name: '',
      code: '',
      currency: '',
      is_active: true,
    }),
    normalize(item = {}) {
      return {
        id: item.id ?? null,
        name: item.name ?? '',
        code: item.code ?? '',
        currency: item.currency ?? '',
        is_active: boolValue(item.is_active, true),
      }
    },
    serialize(form) {
      return {
        name: form.name,
        code: form.code,
        currency: form.currency,
        is_active: Boolean(form.is_active),
      }
    },
    columns: [
      { key: 'id', label: 'ID', value: (item) => item.id ?? '-' },
      { key: 'name', label: 'Name', value: (item) => item.name || '-' },
      { key: 'code', label: 'Code', value: (item) => item.code || '-' },
      { key: 'currency', label: 'Currency', value: (item) => item.currency || '-' },
      {
        key: 'status',
        label: 'Status',
        value: (item) => (item.is_active === false ? 'Inactive' : 'Active'),
        tone: (item) => (item.is_active === false ? 'muted' : 'success'),
      },
    ],
    describe(item) {
      return item.name || `Country #${item.id}`
    },
  },
  categories: {
    key: 'categories',
    label: 'Categories',
    singular: 'Category',
    endpoint: '/categories',
    routeBase: '/categories',
    emptyMessage: 'No categories found.',
    createForm: () => ({
      name: '',
      description: '',
      is_active: true,
    }),
    normalize(item = {}) {
      return {
        id: item.id ?? null,
        name: localizedValue(item.name, ''),
        description: localizedValue(item.description, ''),
        is_active: boolValue(item.is_active, true),
      }
    },
    serialize(form) {
      return {
        name: form.name,
        description: form.description,
        is_active: Boolean(form.is_active),
      }
    },
    columns: [
      { key: 'id', label: 'ID', value: (item) => item.id ?? '-' },
      { key: 'name', label: 'Name', value: (item) => localizedValue(item.name, item.name || '-') },
      {
        key: 'description',
        label: 'Description',
        value: (item) => localizedValue(item.description, item.description || '-'),
      },
      {
        key: 'status',
        label: 'Status',
        value: (item) => (item.is_active === false ? 'Inactive' : 'Active'),
        tone: (item) => (item.is_active === false ? 'muted' : 'success'),
      },
    ],
    describe(item) {
      return localizedValue(item.name, `Category #${item.id}`)
    },
  },
  products: {
    key: 'products',
    label: 'Products',
    singular: 'Product',
    endpoint: '/products',
    routeBase: '/products',
    emptyMessage: 'No products found.',
    createForm: () => ({
      tenant_id: '',
      category_id: '',
      sub_category_id: '',
      units_of_measure_id: '',
      sku: '',
      barcode: '',
      name_en: '',
      name_ar: '',
      description_en: '',
      description_ar: '',
      is_active: true,
      countries: [],
    }),
    normalize(item = {}) {
      return {
        id: item.id ?? null,
        tenant_id: item.tenant_id ?? '',
        category_id: item.category_id ?? '',
        sub_category_id: item.sub_category_id ?? '',
        units_of_measure_id: item.units_of_measure_id ?? '',
        sku: item.sku ?? '',
        barcode: item.barcode ?? '',
        name_en: item.name?.en ?? '',
        name_ar: item.name?.ar ?? '',
        description_en: item.description?.en ?? '',
        description_ar: item.description?.ar ?? '',
        is_active: boolValue(item.is_active, true),
        countries: Array.isArray(item.countries)
          ? item.countries.map((country, index) => ({
              id: country.id ?? null,
              local_id: `${country.id ?? 'new'}-${index}`,
              country_id: country.country_id ?? country.id ?? '',
              name: country.name ?? '',
              code: country.code ?? '',
              currency: country.currency ?? '',
              price: country.price ?? '',
            }))
          : [],
      }
    },
    serialize(form, lookups = {}) {
      const countryOptions = lookups.countries || []

      return {
        tenant_id: numberOrNull(form.tenant_id),
        category_id: numberOrNull(form.category_id),
        sub_category_id: numberOrNull(form.sub_category_id),
        units_of_measure_id: numberOrNull(form.units_of_measure_id),
        sku: form.sku,
        barcode: form.barcode,
        name: {
          en: form.name_en,
          ar: form.name_ar,
        },
        description: {
          en: form.description_en,
          ar: form.description_ar,
        },
        is_active: Boolean(form.is_active),
        countries: form.countries.map((country) => {
          const selected = countryOptions.find((option) => String(option.id) === String(country.country_id))

          return {
            id: country.id || undefined,
            country_id: numberOrNull(country.country_id),
            name: selected?.name ?? country.name ?? '',
            code: selected?.code ?? country.code ?? '',
            currency: country.currency || selected?.currency || '',
            price: numberOrNull(country.price),
          }
        }),
      }
    },
    columns: ({ filter } = {}) => {
      const nameColumn = {
        key: 'name',
        label: 'Product',
        value: (item) => {
          const normalizedName =
            item?.name ??
            item?.product_name ??
            (item?.name_en || item?.name_ar
              ? {
                  en: item?.name_en,
                  ar: item?.name_ar,
                }
              : null)

          return localizedValue(normalizedName, item?.name_en || item?.name_ar || 'Unnamed product')
        },
      }

      const status = {
        key: 'status',
        label: 'Status',
        value: (item) => (item.is_active === false ? 'Inactive' : 'Active'),
        tone: (item) => (item.is_active === false ? 'muted' : 'success'),
      }

      if (filter?.type === 'category') {
        return [
          { key: 'id', label: 'ID', value: (item) => item.id ?? item.product_id ?? '-' },
          nameColumn,
          {
            key: 'countries',
            label: 'Countries, Prices & Currencies',
            value: (item) => productCountrySummary(item.countries),
          },
        ]
      }

      const base = [
        { key: 'id', label: 'ID', value: (item) => item.id ?? '-' },
        nameColumn,
        { key: 'sku', label: 'SKU', value: (item) => item.sku || '-' },
        { key: 'barcode', label: 'Barcode', value: (item) => item.barcode || '-' },
        {
          key: 'category',
          label: 'Category',
          value: (item) => `Category ${item.category_id ?? '-'} / Sub ${item.sub_category_id ?? '-'}`,
        },
      ]

      if (filter?.type === 'country') {
        return [
          ...base,
          { key: 'price', label: 'Price', value: (item) => item.price ?? '-' },
          { key: 'currency', label: 'Currency', value: (item) => item.currency ?? '-' },
          status,
        ]
      }

      return [
        ...base,
        {
          key: 'countries',
          label: 'Countries, Prices & Currencies',
          value: (item) => productCountrySummary(item.countries),
        },
        status,
      ]
    },
    describe(item) {
      return localizedValue(item.name, `Product #${item.id}`)
    },
  },
}

export const getResourceConfig = (resource) => resourceConfigs[resource]
