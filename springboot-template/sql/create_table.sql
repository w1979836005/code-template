-- ============================================================
-- gblog 全量建表脚本（从零开始，一次建完当前设计的全部表）
-- 数据库：gblog（MySQL 8.0+，字符集 utf8mb4 / utf8mb4_0900_ai_ci）
-- 内容：
--   user 用户表 / post 帖子表
--
-- 说明：
--   1. 字段统一使用下划线命名；脚本可重复执行（IF NOT EXISTS）。
--   2. 外键类字段（user_id / audit_user_id）统一 bigint，
--      与 user.id、post.id 类型保持一致（不使用 unsigned 形式）；本脚本不建物理外键。
--   3. user.tags 用 json 类型存数组；
--      Java 侧用 String 承接即可，如需自动转 List 请在实体上配置 JSON TypeHandler。
--   4. user.tags 的所有可选标签由后端放在一个 json 文件里下发，不入库。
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
-- 帖子表
-- status 与 audit_status 互相独立：status 是内容状态，audit_status 是审核状态
-- 前台可见条件：is_delete=0 AND status=1 AND audit_status=2 AND visibility=0 AND published_at<=NOW()
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `post`
(
    `id`            bigint       NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `user_id`       bigint       NOT NULL COMMENT '发布用户ID',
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
    KEY `idx_status_published_at` (`status`, `published_at`),
    KEY `idx_audit_status` (`audit_status`),
    KEY `idx_audit_user_id` (`audit_user_id`),
    KEY `idx_list` (`is_delete`, `status`, `audit_status`, `visibility`, `published_at`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci COMMENT ='帖子表';
