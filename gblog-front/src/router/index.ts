import { createRouter, createWebHistory } from 'vue-router'
import BasicLayout from '../layouts/BasicLayout.vue'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ---- 带页头页脚的常规布局（007 里带 header + footer 的页面）----
    {
      path: '/',
      component: BasicLayout,
      children: [
        // 首页 / 文章
        { path: '', name: 'home', component: HomeView },
        {
          path: 'posts',
          name: 'posts',
          component: () => import('../views/PostListView.vue'),
        },
        {
          path: 'post/:id',
          name: 'post',
          component: () => import('../views/PostView.vue'),
        },
        // 归档
        {
          path: 'archive',
          name: 'archive',
          component: () => import('../views/ArchiveView.vue'),
        },
        // 分类
        {
          path: 'categories',
          name: 'categories',
          component: () => import('../views/CategoriesView.vue'),
        },
        {
          path: 'category/:id',
          name: 'category',
          component: () => import('../views/CategoryView.vue'),
        },
        // 标签
        {
          path: 'tags',
          name: 'tags',
          component: () => import('../views/TagsView.vue'),
        },
        {
          path: 'tag/:id',
          name: 'tag',
          component: () => import('../views/TagView.vue'),
        },
        // 专题
        {
          path: 'topics',
          name: 'topics',
          component: () => import('../views/TopicsView.vue'),
        },
        {
          path: 'topic/:id',
          name: 'topic',
          component: () => import('../views/TopicView.vue'),
        },
        // 说说
        {
          path: 'moments',
          name: 'moments',
          component: () => import('../views/MomentListView.vue'),
        },
        {
          path: 'moment/:id',
          name: 'moment',
          component: () => import('../views/MomentView.vue'),
        },
        // 留言 / 友链
        {
          path: 'guestbook',
          name: 'guestbook',
          component: () => import('../views/GuestbookView.vue'),
        },
        {
          path: 'links',
          name: 'links',
          component: () => import('../views/LinksView.vue'),
        },
        // 登录 / 搜索 / 关于
        {
          path: 'login',
          name: 'login',
          component: () => import('../views/LoginView.vue'),
        },
        {
          path: 'search',
          name: 'search',
          component: () => import('../views/SearchView.vue'),
        },
        {
          path: 'about',
          name: 'about',
          component: () => import('../views/AboutView.vue'),
        },
        // 404（007 的 404.html 也带页头页脚）
        {
          path: ':pathMatch(.*)*',
          name: 'notFound',
          component: () => import('../views/NotFoundView.vue'),
        },
      ],
    },
    // ---- 写作台：007 的 write.html 是独立布局，没有页头页脚 ----
    {
      path: '/write',
      name: 'write',
      component: () => import('../views/WriteView.vue'),
    },
  ],
})

export default router
