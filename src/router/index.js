

import ProductsList from '@/views/products/ProductsList.vue'
import { createRouter, createWebHistory } from 'vue-router'
import AddProduct from '../views/products/AddProduct.vue'
import EditProduct from '@/views/products/EditProduct.vue'


import Dashboard from '@/views/Dashboard.vue'
import Setting from '@/views/Setting.vue'
export const routes = [
  { path: '/', name: 'dashboard', component: Dashboard, meta: { title: 'لوحة التحكم', icon: 'dash' ,   showInSidebar: true } },
  { path: '/products', name: 'products', component: ProductsList, meta: { title: 'الأصناف', icon: 'box',   showInSidebar: true } },
  { path: '/add-product', name: 'add-product', component: AddProduct, meta: { title: 'إضافة صنف', icon: 'plus', hideActions: true ,   showInSidebar: true} },
  { path: '/product/:id', name: 'edit-product', component: EditProduct ,meta:{showInSidebar:false}},
 
  // { path: '/moves', name: 'moves', component: , meta: { title: 'الحركات', icon: 'swap' , showInSidebar: true} },
  // { path: '/reports', name: 'reports', component: , meta: { title: 'التقارير', icon: 'chart' ,  showInSidebar: true} },
  { path: '/settings', name: 'settings', component: Setting, meta: { title: 'الإعدادات', icon: 'gear'  , showInSidebar: true} },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
