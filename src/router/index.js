import { createRouter, createWebHistory } from 'vue-router'
import CategoriesView from '../pages/CategoriesView.vue'
import ProductsView from '../pages/ProductsView.vue'

const routes = [
    { path: '/', redirect: '/categories' },
    { path: '/categories', name: 'categories', component: CategoriesView },
    { path: '/products', name: 'products', component: ProductsView },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

export default router
