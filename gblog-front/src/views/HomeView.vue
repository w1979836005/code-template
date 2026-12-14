<template>
  <div id="homeView">
    homeView

    <h1 class="text-3xl font-bold underline">Hello world!</h1>

    <button class="bg-sky-500 hover:bg-sky-700 ...">Save changes</button>

    <!-- 外层容器：圆角 + 边框 + 阴影 + 裁切，这是"高级感"的来源 -->
    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <!-- 表头：浅灰底 + 小号大写 + 字重区分 -->
          <thead>
          <tr class="border-b border-slate-200 bg-slate-50/80">
            <th class="w-10 px-4 py-3">
              <input type="checkbox" class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
            </th>
            <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">编号</th>
            <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">缺陷标题</th>
            <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">状态</th>
            <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">严重级别</th>
            <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">创建时间</th>
            <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">操作</th>
          </tr>
          </thead>

          <!-- 表体：只画行分隔线，hover 高亮 -->
          <tbody class="divide-y divide-slate-100">
          <tr class="transition-colors hover:bg-slate-50/70">
            <td class="px-4 py-3.5">
              <input type="checkbox" class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
            </td>
            <td class="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums">BUG-1042</td>
            <td class="px-4 py-3.5">
              <div class="font-medium text-slate-900">上传头像时偶发 500 错误</div>
              <div class="mt-0.5 text-xs text-slate-400">文件大小超过 2MB 时必现</div>
            </td>
            <td class="px-4 py-3.5">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
              <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
              待修复
            </span>
            </td>
            <td class="px-4 py-3.5">
            <span class="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-200">
              严重
            </span>
            </td>
            <td class="px-4 py-3.5 text-right text-xs text-slate-500 tabular-nums">2026-12-14 11:23</td>
            <td class="px-4 py-3.5 text-right">
              <button class="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700">
                查看
              </button>
            </td>
          </tr>

          <tr class="transition-colors hover:bg-slate-50/70">
            <td class="px-4 py-3.5">
              <input type="checkbox" class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
            </td>
            <td class="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums">BUG-1041</td>
            <td class="px-4 py-3.5">
              <div class="font-medium text-slate-900">登录 Token 过期后未跳转登录页</div>
              <div class="mt-0.5 text-xs text-slate-400">刷新页面后仍显示已登录状态</div>
            </td>
            <td class="px-4 py-3.5">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              已修复
            </span>
            </td>
            <td class="px-4 py-3.5">
            <span class="inline-flex items-center rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
              一般
            </span>
            </td>
            <td class="px-4 py-3.5 text-right text-xs text-slate-500 tabular-nums">2026-12-14 10:05</td>
            <td class="px-4 py-3.5 text-right">
              <button class="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700">
                查看
              </button>
            </td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>

    <button class="
  inline-flex items-center justify-center gap-2
  rounded-lg font-medium
  transition-all duration-150 ease-out
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
  disabled:pointer-events-none disabled:opacity-50
  active:scale-[0.97]

  px-5 py-2.5 text-sm text-white
  bg-indigo-600 hover:bg-indigo-500
  shadow-sm hover:shadow-md
">
      开始测试
    </button>
  </div>
</template>

<script lang="ts" setup></script>
