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