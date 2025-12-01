import { useUserStore } from '@/stores'
import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'

// createRouter 创建路由实例
//  1. createWebHistory（History 模式）
//  2. createWebHashHistory（Hash 模式）
// vite 中的环境变量 import.meta.env.BASE_URL，这个配置需要在 vite.config.js 中进行配置 base 的值。
// 
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', component: () =>import('@/views/login/LoginPage.vue') },   // 登录页
    { 
      path: '/', 
      component: () => import('@/views/layout/LayoutContainer.vue'),
      redirect: '/article/manage',
      children: [
        { 
          path: '/article/manage',  
          component: () => import('@/views/article/ArticleManage.vue') 
        },
        {
          path: '/article/channel',
          component: () => import('@/views/article/ArticleChannel.vue')
        },
        {
          path: '/statistics',
          component: () => import('@/views/statistics/StatisticsPage.vue')
        },
        { 
          path: '/user/avatar',  
          component: () => import('@/views/user/UserAvatar.vue') 
        },
        {
          path: '/user/profile',
          component: () => import('@/views/user/UserProfile.vue')
        },
        { 
          path: '/user/password',  
          component: () => import('@/views/user/UserPassword.vue') 
        }
      ]
    } 
  ]
})

/**
 * 登录访问拦截 => vue3新版的默认是直接放行的
 *  根据返回值决定，是放行还是拦截
 *  返回值：
 *    1. undefined / true 直接放行（vue2 老版本的必须 next()才会进入下一步）
 *    2. false 拦截 from 的地址页面
 *    3. 具体的路径或者路径对象，拦截到对应的地址 
 *      - '/login' { name: 'login' } 
 */
router.beforeEach((to, from)=>{
  // 如果没有 token，并且访问的是非登录页，拦截到登录页面，其它情况正常放行
  const userStore = useUserStore()
  if(!userStore.token && to.path !== '/login'){
    return '/login'
  }
  return true
})

export default router
