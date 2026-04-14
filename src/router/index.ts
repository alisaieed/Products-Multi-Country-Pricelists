import { createRouter, createWebHistory } from 'vue-router'
import Countries from '../pages/Countries.vue'
import Categories from '../pages/Categories.vue'
import Products from '../pages/Products.vue'
import ResourceFormPage from '../components/admin/ResourceFormPage.vue'
import ResourceDeletePage from '../components/admin/ResourceDeletePage.vue'

const routes = [
  { path: '/', redirect: '/products' },
  { path: '/products', name: 'Products', component: Products },
  {
    path: '/products/create',
    name: 'ProductCreate',
    component: ResourceFormPage,
    props: { resource: 'products', mode: 'create' },
  },
  {
    path: '/products/:id/edit',
    name: 'ProductEdit',
    component: ResourceFormPage,
    props: (route: { params: { id: string } }) => ({
      resource: 'products',
      mode: 'edit',
      id: route.params.id,
    }),
  },
  {
    path: '/products/:id/delete',
    name: 'ProductDelete',
    component: ResourceDeletePage,
    props: (route: { params: { id: string } }) => ({ resource: 'products', id: route.params.id }),
  },
  { path: '/countries', name: 'Countries', component: Countries },
  {
    path: '/countries/create',
    name: 'CountryCreate',
    component: ResourceFormPage,
    props: { resource: 'countries', mode: 'create' },
  },
  {
    path: '/countries/:id/edit',
    name: 'CountryEdit',
    component: ResourceFormPage,
    props: (route: { params: { id: string } }) => ({
      resource: 'countries',
      mode: 'edit',
      id: route.params.id,
    }),
  },
  {
    path: '/countries/:id/delete',
    name: 'CountryDelete',
    component: ResourceDeletePage,
    props: (route: { params: { id: string } }) => ({ resource: 'countries', id: route.params.id }),
  },
  { path: '/categories', name: 'Categories', component: Categories },
  {
    path: '/categories/create',
    name: 'CategoryCreate',
    component: ResourceFormPage,
    props: { resource: 'categories', mode: 'create' },
  },
  {
    path: '/categories/:id/edit',
    name: 'CategoryEdit',
    component: ResourceFormPage,
    props: (route: { params: { id: string } }) => ({
      resource: 'categories',
      mode: 'edit',
      id: route.params.id,
    }),
  },
  {
    path: '/categories/:id/delete',
    name: 'CategoryDelete',
    component: ResourceDeletePage,
    props: (route: { params: { id: string } }) => ({ resource: 'categories', id: route.params.id }),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
