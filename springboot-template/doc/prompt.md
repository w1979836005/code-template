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

ui设计稿文件夹： E:\code-template\ui-design

其中 E:\code-template\ui-design\002 这个002的风格是我喜欢的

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



# 补充文件上传接口

【项目背景】
当前博客后端已经有了post、user的接口，我现在需要补充file文件上传的接口，对于文件上传接口目前已经有：

```java
@RestController
@RequestMapping("/file")
public class FileController {

}

```

```java
public class FileServiceImpl implements FileService {
    @Override
    public String uploadFile(String type, MultipartFile file) {
        return "";
    }

    /**
     * 校验请求参数
     * @param type 文件类型
     * @param file 文件
     */
    private void validFileUploadRequest(String type, MultipartFile file) {
        //非空校验
        if(type == null || file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.PARAM_ERROR);
        }

        //文件类型校验
        if(!type.equals(FileConstant.FILE_TYPE_AVATAR) && !type.equals( FileConstant.FILE_TYPE_OTHER) ) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,"文件请求类型错误");
        }

        //文件大小校验

        //文件扩展名类型校验  -other  -avatar：限制为图片

        //落盘

        //返回可访问URL
    }
}

```

```yaml
server:
  # 启动端口
  port: 8081
  # 接口访问前缀
  servlet:
    context-path: /api
spring:
  application:
    # 应用名称
    name: springboot-template
  # 数据库配置
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://127.0.0.1:3306/gblog?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true&rewriteBatchedStatements=true&zeroDateTimeBehavior=convertToNull
    username: root
    password: 123456
  # 文件上传限制
  servlet:
    multipart:
      max-file-size: 5MB
      max-request-size: 10MB

# springdoc-openapi项目配置
springdoc:
  swagger-ui:
    path: /swagger-ui.html
    tags-sorter: alpha
    operations-sorter: alpha
  group-configs:
      paths-to-match: '/**'
      packages-to-scan: com.gaoqiao.template.controller

jwt:
  # HS256 要求 >= 32 字节
  secret: ${JWT_SECRET:springboot-template-secret-key-please-change-me-32bytes-min}
  # 过期毫秒数，48 小时
  expiration: 172800000

# 业务开关配置
app:
  post:
    # 帖子审核开关：true 提交审核后进入待审核；false 提交即发布（audit_status 直接为审核通过）
    audit-enabled: true

file:
  static-dir: uploads
  access-prefix: /files
```


【任务目标】
1. 先在test中写FileControllerTest，先写测试用例（遵循TDD开发规范）
2. 补充文件上传接口，根据我现在有的注释以及配置
3. 补充后启动跑测试，测试若失败，则修补bug，结束后停止掉运行的程序

【通用约束】
- 先阅读项目代码，确认技术栈、分层结构、ORM 用法，严格遵循现有代码风格和命名习惯。
- 不要引入新的第三方依赖。
- 所有状态值必须通过枚举/常量引用，禁止在代码里出现魔法数字。
- 不要修改 user 表及其相关代码。
- 每完成一项，列出改动文件清单和改动摘要。



# 调整

1. 首页前端post列表的收藏按钮去掉
2. 前端ui展示现在还有一个问题，就是文章标签在post列表，以及post详情都没有展示，也需要展示，一个文章可以有多个文章标签
3. 说说也要去掉收藏按钮

# 数据库表设计

user：
- 增加 tags 单字段存json多个标签
- 全部的标签存放在一个json文件中

category(分类表)：

id
name
description
sort_order  '排序值，越小越靠前'
status 状态：1启用，0禁用
create_time
update_time
is_delete


post:
- 增加 category_id 字段


tag(文章标签表):

id
name
status 状态：1启用，0禁用
create_time
update_time
is_delete


post_tag （post tag关联表）

post_id
tag_id
create_time


moment（说说表）

id
user_id
content
images 图片数组
`visibility` TINYINT NOT NULL DEFAULT 1 COMMENT '可见性：1公开，2仅自己',
`status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常，0隐藏/审核中',
create_time
update_time
is_delete


guestbook_message(留言表)

`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '留言ID',
`user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '登录用户ID，匿名留言为NULL',
`nickname` VARCHAR(50) NOT NULL COMMENT '留言者昵称，匿名必填',
`email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱，可选，不公开',
`content` VARCHAR(1000) NOT NULL COMMENT '留言内容',
`ip` VARCHAR(45) DEFAULT NULL COMMENT '留言IP，兼容IPv6',
`status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0待审核，1已通过，2已拒绝，3已隐藏',
create_time
update_time
is_delete


post_comment:(帖子评论)

id
post_id
user_id
content
`parent_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '父评论ID，NULL为顶级评论',
root_id
reply_to_user_id
status '状态：1正常，0隐藏'  DEFAULT 1
ip
create_time
update_time
is_delete


moment_comment:(说说评论)

id
moment_id
user_id
content
parent_id
root_id
reply_to_user_id
status  '状态：1正常，0隐藏' DEFAULT 1
create_time
update_time
is_delete


guestbook_reply（留言回复表）

id
message_id
user_id
content
parent_id
root_id
`reply_to_user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '回复哪个用户',
`status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0待审核，1已通过，2已拒绝，3已隐藏',
ip
create_time
update_time
is_delete

friend_link(友链表)

id
name
url
description
email
`sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
`status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0待审核，1已通过，2已拒绝，3已隐藏',
`is_online` TINYINT DEFAULT NULL COMMENT '站点是否可访问：1正常，0失效，NULL未检测',

create_time
update_time
is_delete