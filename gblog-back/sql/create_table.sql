-- ============================================================
-- gblog 全量建表脚本（从零开始，一次建完当前设计的全部表）
-- 数据库：gblog（MySQL 8.0+，字符集 utf8mb4 / utf8mb4_0900_ai_ci）
-- 内容：
--   user 用户表 / category 分类表 / tag 文章标签表 / post 帖子表 /
--   post_tag 帖子标签关联表 / post_comment 帖子评论表 /
--   moment 说说表 / moment_comment 说说评论表 /
--   guestbook_message 留言表 / guestbook_reply 留言回复表 /
--   friend_link 友链表
--
-- 说明：
--   1. 字段统一使用下划线命名；脚本可重复执行（IF NOT EXISTS）。
--   2. 已有旧库（只有 user、post）升级请用 sql/update_user_post_and_add.sql。
--   3. 外键类字段（user_id / post_id / tag_id / message_id …）统一 bigint，
--      与 user.id、post.id 类型保持一致（不使用 unsigned 形式）；本脚本不建物理外键。
--   4. user.tags、moment.images 用 json 类型存数组；
--      Java 侧用 String 承接即可，如需自动转 List 请在实体上配置 JSON TypeHandler。
--   5. user.tags 的所有可选标签由后端放在一个 json 文件里下发，不入库。
--   6. 文章与标签是多对多关系（post_tag），一篇文章可以有多个标签。
-- ============================================================

CREATE DATABASE IF NOT EXISTS `gblog`
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE `gblog`;

-- ------------------------------------------------------------
-- 用户表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user`
(
    `id`            bigint       NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `username`      varchar(64)           DEFAULT NULL COMMENT '展示用户名/昵称',
    `user_avatar`   varchar(512)          DEFAULT NULL COMMENT '用户头像URL',
    `gender`        tinyint               DEFAULT '0' COMMENT '性别：0未知 1男 2女',
    `profile`       varchar(512)          DEFAULT NULL COMMENT '个人简介',
    `tags`          json                  DEFAULT NULL COMMENT '用户标签，JSON 数组，如 ["Java","前端"]',
    `user_account`  varchar(64)  NOT NULL COMMENT '登录账号',
    `user_password` varchar(255) NOT NULL COMMENT '密码（加密哈希）',
    `phone`         varchar(32)           DEFAULT NULL COMMENT '手机号',
    `email`         varchar(128)          DEFAULT NULL COMMENT '邮箱',
    `status`        tinyint      NOT NULL DEFAULT '0' COMMENT '状态：0正常 1封号',
    `user_role`     varchar(32)  NOT NULL DEFAULT 'user' COMMENT '角色：user普通用户 admin管理员 superadmin超级管理员',
    `create_time`   datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`     tinyint      NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_account` (`user_account`),
    KEY `idx_phone` (`phone`),
    KEY `idx_email` (`email`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='用户表';

-- ------------------------------------------------------------
-- 分类表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `category`
(
    `id`          bigint      NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name`        varchar(64) NOT NULL COMMENT '分类名称',
    `description` varchar(500)         DEFAULT NULL COMMENT '分类描述',
    `sort_order`  int         NOT NULL DEFAULT '0' COMMENT '排序值，越小越靠前',
    `status`      tinyint     NOT NULL DEFAULT '1' COMMENT '状态：1启用 0禁用',
    `create_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`   tinyint     NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_name` (`name`),
    KEY `idx_status_sort` (`status`, `sort_order`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='分类表';

-- ------------------------------------------------------------
-- 文章标签表
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tag`
(
    `id`          bigint      NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name`        varchar(64) NOT NULL COMMENT '标签名称',
    `status`      tinyint     NOT NULL DEFAULT '1' COMMENT '状态：1启用 0禁用',
    `create_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`   tinyint     NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_name` (`name`),
    KEY `idx_status` (`status`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='文章标签表';

-- ------------------------------------------------------------
-- 帖子表
-- status 与 audit_status 互相独立：status 是内容状态，audit_status 是审核状态
-- 前台可见条件：is_delete=0 AND status=1 AND audit_status=2 AND visibility=0 AND published_at<=NOW()
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `post`
(
    `id`            bigint       NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id`       bigint       NOT NULL COMMENT '发布用户ID',
    `category_id`   bigint                DEFAULT NULL COMMENT '分类ID，NULL为未分类',
    `title`         varchar(200) NOT NULL COMMENT '标题',
    `content`       mediumtext   NOT NULL COMMENT '内容（Markdown内容，支持解析）',
    `status`        tinyint      NOT NULL DEFAULT '0' COMMENT '内容状态：0草稿 1已发布 2已下线',
    `audit_status`  tinyint      NOT NULL DEFAULT '0' COMMENT '审核状态：0未提交 1待审核 2审核通过 3审核拒绝',
    `audit_remark`  varchar(500)          DEFAULT NULL COMMENT '审核意见/拒绝原因',
    `audit_user_id` bigint                DEFAULT NULL COMMENT '审核人ID',
    `audit_time`    datetime              DEFAULT NULL COMMENT '审核时间',
    `summary`       varchar(500)          DEFAULT NULL COMMENT '摘要',
    `cover_image`   varchar(512)          DEFAULT NULL COMMENT '封面图URL',
    `published_at`  datetime              DEFAULT NULL COMMENT '发布时间',
    `view_count`    int unsigned NOT NULL DEFAULT '0' COMMENT '浏览量',
    `allow_comment` tinyint      NOT NULL DEFAULT '0' COMMENT '是否允许评论：0允许 1不允许',
    `visibility`    tinyint      NOT NULL DEFAULT '0' COMMENT '可见性：0公开 1私密',
    `create_time`   datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`   datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`     tinyint      NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_category_id` (`category_id`),
    KEY `idx_status_published_at` (`status`, `published_at`),
    KEY `idx_audit_status` (`audit_status`),
    KEY `idx_audit_user_id` (`audit_user_id`),
    KEY `idx_list` (`is_delete`, `status`, `audit_status`, `visibility`, `published_at`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='帖子表';

-- ------------------------------------------------------------
-- 帖子标签关联表（一篇文章可以有多个标签）
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `post_tag`
(
    `post_id`     bigint   NOT NULL COMMENT '帖子ID',
    `tag_id`      bigint   NOT NULL COMMENT '标签ID',
    `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`post_id`, `tag_id`),
    KEY `idx_tag_id` (`tag_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='帖子标签关联表';

-- ------------------------------------------------------------
-- 帖子评论表
-- status：1正常 0隐藏；parent_id 为 NULL 是顶级评论
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `post_comment`
(
    `id`               bigint        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `post_id`          bigint        NOT NULL COMMENT '帖子ID',
    `user_id`          bigint        NOT NULL COMMENT '评论用户ID',
    `content`          varchar(1000) NOT NULL COMMENT '评论内容',
    `parent_id`        bigint                 DEFAULT NULL COMMENT '父评论ID，NULL为顶级评论',
    `root_id`          bigint                 DEFAULT NULL COMMENT '根评论ID，顶级评论为NULL',
    `reply_to_user_id` bigint                 DEFAULT NULL COMMENT '回复哪个用户',
    `status`           tinyint       NOT NULL DEFAULT '1' COMMENT '状态：1正常 0隐藏',
    `ip`               varchar(45)            DEFAULT NULL COMMENT '评论IP，兼容IPv6',
    `create_time`      datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`      datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`        tinyint       NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    KEY `idx_post_id` (`post_id`, `root_id`),
    KEY `idx_parent_id` (`parent_id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='帖子评论表';

-- ------------------------------------------------------------
-- 说说表
-- visibility：1公开 2仅自己；status：1正常 0隐藏/审核中
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `moment`
(
    `id`          bigint        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id`     bigint        NOT NULL COMMENT '发布用户ID',
    `content`     varchar(2000) NOT NULL COMMENT '说说内容',
    `images`      json                   DEFAULT NULL COMMENT '图片数组（JSON，如 ["/files/a.png"]）',
    `visibility`  tinyint       NOT NULL DEFAULT '1' COMMENT '可见性：1公开 2仅自己',
    `status`      tinyint       NOT NULL DEFAULT '1' COMMENT '状态：1正常 0隐藏/审核中',
    `create_time` datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`   tinyint       NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_list` (`is_delete`, `status`, `visibility`, `create_time`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='说说表';

-- ------------------------------------------------------------
-- 说说评论表
-- status：1正常 0隐藏；parent_id 为 NULL 是顶级评论
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `moment_comment`
(
    `id`               bigint        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `moment_id`        bigint        NOT NULL COMMENT '说说ID',
    `user_id`          bigint        NOT NULL COMMENT '评论用户ID',
    `content`          varchar(1000) NOT NULL COMMENT '评论内容',
    `parent_id`        bigint                 DEFAULT NULL COMMENT '父评论ID，NULL为顶级评论',
    `root_id`          bigint                 DEFAULT NULL COMMENT '根评论ID，顶级评论为NULL',
    `reply_to_user_id` bigint                 DEFAULT NULL COMMENT '回复哪个用户',
    `status`           tinyint       NOT NULL DEFAULT '1' COMMENT '状态：1正常 0隐藏',
    `create_time`      datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`      datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`        tinyint       NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    KEY `idx_moment_id` (`moment_id`, `root_id`),
    KEY `idx_parent_id` (`parent_id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='说说评论表';

-- ------------------------------------------------------------
-- 留言表
-- status：0待审核 1已通过 2已拒绝 3已隐藏
-- user_id 为 NULL 表示匿名留言，此时 nickname 必填
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `guestbook_message`
(
    `id`          bigint        NOT NULL AUTO_INCREMENT COMMENT '留言ID',
    `user_id`     bigint                 DEFAULT NULL COMMENT '登录用户ID，匿名留言为NULL',
    `nickname`    varchar(50)   NOT NULL COMMENT '留言者昵称，匿名必填',
    `email`       varchar(100)           DEFAULT NULL COMMENT '邮箱，可选，不公开',
    `content`     varchar(1000) NOT NULL COMMENT '留言内容',
    `ip`          varchar(45)            DEFAULT NULL COMMENT '留言IP，兼容IPv6',
    `status`      tinyint       NOT NULL DEFAULT '0' COMMENT '状态：0待审核 1已通过 2已拒绝 3已隐藏',
    `create_time` datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`   tinyint       NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_list` (`is_delete`, `status`, `create_time`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='留言表';

-- ------------------------------------------------------------
-- 留言回复表
-- status：0待审核 1已通过 2已拒绝 3已隐藏
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `guestbook_reply`
(
    `id`               bigint        NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `message_id`       bigint        NOT NULL COMMENT '留言ID',
    `user_id`          bigint        NOT NULL COMMENT '回复用户ID（站内用户）',
    `content`          varchar(1000) NOT NULL COMMENT '回复内容',
    `parent_id`        bigint                 DEFAULT NULL COMMENT '父回复ID，NULL为顶级回复',
    `root_id`          bigint                 DEFAULT NULL COMMENT '根回复ID，顶级回复为NULL',
    `reply_to_user_id` bigint                 DEFAULT NULL COMMENT '回复哪个用户',
    `status`           tinyint       NOT NULL DEFAULT '0' COMMENT '状态：0待审核 1已通过 2已拒绝 3已隐藏',
    `ip`               varchar(45)            DEFAULT NULL COMMENT '回复IP，兼容IPv6',
    `create_time`      datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time`      datetime      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`        tinyint       NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    KEY `idx_message_id` (`message_id`, `root_id`),
    KEY `idx_parent_id` (`parent_id`),
    KEY `idx_user_id` (`user_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='留言回复表';

-- ------------------------------------------------------------
-- 友链表
-- status：0待审核 1已通过 2已拒绝 3已隐藏；is_online：1正常 0失效 NULL未检测
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `friend_link`
(
    `id`          bigint       NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name`        varchar(100) NOT NULL COMMENT '站点名称',
    `url`         varchar(512) NOT NULL COMMENT '站点地址',
    `description` varchar(500)          DEFAULT NULL COMMENT '站点描述',
    `email`       varchar(128)          DEFAULT NULL COMMENT '站点联系邮箱',
    `sort_order`  int          NOT NULL DEFAULT '0' COMMENT '排序值，越小越靠前',
    `status`      tinyint      NOT NULL DEFAULT '0' COMMENT '状态：0待审核 1已通过 2已拒绝 3已隐藏',
    `is_online`   tinyint               DEFAULT NULL COMMENT '站点是否可访问：1正常 0失效 NULL未检测',
    `create_time` datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` datetime     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_delete`   tinyint      NOT NULL DEFAULT '0' COMMENT '逻辑删除：0未删 1已删',
    PRIMARY KEY (`id`),
    KEY `idx_status_sort` (`status`, `sort_order`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='友链表';
