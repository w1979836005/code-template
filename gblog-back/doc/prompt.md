# 生成post相关接口
## 项目背景：

你是一名专业的后端开发工程师，当前项目是一个博客项目，目前还只有后端，使用的技术栈为：java + spring + springMVC + springboot + mybatis-plus + jwt + mysql

## 任务目标：

帮我生成 post 表的接口，具体的接口清单如下：

- addPost 新增帖子（登录都可以发布帖子）
- deletePost 删除帖子（可以删除自己的或者管理员删除其他的）
- updatePost 修改帖子（管理员修改）
- editorPost 修改帖子（用户修改帖子）
- listPost 查询帖子（分页查询帖子）
- getPostDetail 获取单篇帖子

注意：我已经帮你生成基础的crud代码使用mybatis-plus生成器
## 代码风格/架构风格

代码风格以及架构风格就按照user表的接口来

## 示例

查看user的全部接口，里面的一些处理，post也要参考实战

## 限制条件和边界

1. 仿照现有的接口风格，service实现
2. 注意代码要尽可能简洁，但是需要完整实现功能
3. 不能动其他的代码只需要生成post的相关代码


# 修改002ui以及其余几个文件夹ui

## 项目背景：

你是一名专业的ui设计师，当前项目是一个博客项目，目前已经在ui设计阶段了，我想调整到到满意的ui

ui设计稿文件夹： E:\gblog\ui-design

其中 E:\gblog\ui-design\002 这个002的风格是我喜欢的

## 任务目标：

1. 帮我调整现在的002，具体ide调整如下：
    - 首屏动画展示的时候，顶部的header也要隐藏，到第二屏又展示出来
    - 首屏的信息也需要调整：主标题动态打字机需要内容调整为有名的诗句名言
    - 去掉这两个文字内容：独立写作、 09:09

2. 调整001-006（这里002就按照上面的调整）
    - 相同点；全部都要走现有002的日系风
    - 不同点：改不同的布局，以及其他的差异


## 示例

参考002的实现

## 限制条件和边界

1. 不要乱改动002
2. 改动其他的都要改成002的风格

# post状态

【项目背景】
博客系统，后端数据库 MySQL 8.0，字符集 utf8mb4。post 表原先只有一个 status 字段，
现拆成 status（内容状态）+ audit_status（审核状态）两个字段。项目仍在开发阶段，无存量数据，
不需要做数据迁移和兼容旧数据。

【字段语义】
- status：0 草稿 / 1 已发布 / 2 已下线
- audit_status：0 未提交 / 1 待审核 / 2 审核通过 / 3 审核拒绝
- 新增字段：audit_remark（审核意见/拒绝原因）、audit_user_id（审核人ID）、audit_time（审核时间）
- 默认值：status=0，audit_status=0

【状态流转规则】
- 保存草稿：      status=0, audit_status=0
- 提交审核：      status=0, audit_status=1
- 审核通过：      status=1, audit_status=2, published_at=NOW(), 记录 audit_user_id、audit_time
- 审核拒绝：      status=0, audit_status=3, 记录 audit_remark、audit_user_id、audit_time
- 下线：          status=2, audit_status 保持不变
- 审核开关关闭时：提交即 status=1, audit_status=2, published_at=NOW()

【前台可见条件】（所有面向读者的列表/详情查询都必须带上）
is_delete=0 AND status=1 AND audit_status=2 AND visibility=0 AND published_at<=NOW()

【通用约束】
- 先阅读项目代码，确认技术栈、分层结构、ORM 用法，严格遵循现有代码风格和命名习惯。
- 不要引入新的第三方依赖。
- 所有状态值必须通过枚举/常量引用，禁止在代码里出现魔法数字。
- 不要修改 user 表及其相关代码。
- 每完成一项，列出改动文件清单和改动摘要。

例如user相关的数字，0 1 2 标识gender我已经新建了constant/UserConstant放，post也一样，我新建好了PostConstant