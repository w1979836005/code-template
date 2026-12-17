import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ---- 首页 / 文章（007: index.html / posts.html / post.html）----
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/posts',
      name: 'posts',
      component: () => import('../views/PostListView.vue'),
    },
    {
      path: '/post/:id',
      name: 'post',
      component: () => import('../views/PostView.vue'),
    },
    // ---- 归档（007: archive.html）----
    {
      path: '/archive',
      name: 'archive',
      component: () => import('../views/ArchiveView.vue'),
    },
    // ---- 分类（007: categories.html / category.html）----
    {
      path: '/categories',
      name: 'categories',
      component: () => import('../views/CategoriesView.vue'),
    },
    {
      path: '/category/:id',
      name: 'category',
      component: () => import('../views/CategoryView.vue'),
    },
    // ---- 标签（007: tags.html / tag.html）----
    {
      path: '/tags',
      name: 'tags',
      component: () => import('../views/TagsView.vue'),
    },
    {
      path: '/tag/:id',
      name: 'tag',
      component: () => import('../views/TagView.vue'),
    },
    // ---- 专题（007: topics.html / topic.html）----
    {
      path: '/topics',
      name: 'topics',
      component: () => import('../views/TopicsView.vue'),
    },
    {
      path: '/topic/:id',
      name: 'topic',
      component: () => import('../views/TopicView.vue'),
    },
    // ---- 说说（007: shuoshuo.html / moment.html）----
    {
      path: '/moments',
      name: 'moments',
      component: () => import('../views/MomentListView.vue'),
    },
    {
      path: '/moment/:id',
      name: 'moment',
      component: () => import('../views/MomentView.vue'),
    },
    // ---- 留言 / 友链（007: guestbook.html / links.html）----
    {
      path: '/guestbook',
      name: 'guestbook',
      component: () => import('../views/GuestbookView.vue'),
    },
    {
      path: '/links',
      name: 'links',
      component: () => import('../views/LinksView.vue'),
    },
    // ---- 登录 / 写作台（007: login.html / write.html）----
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/write',
      name: 'write',
      component: () => import('../views/WriteView.vue'),
    },
    // ---- 搜索 / 关于（007: search.html / about.html）----
    {
      path: '/search',
      name: 'search',
      component: () => import('../views/SearchView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
    },
    // ---- 404（007: 404.html）----
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

export default router
