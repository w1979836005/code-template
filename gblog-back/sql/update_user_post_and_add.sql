-- ============================================================
-- gblog 增量脚本：更新 user / post，并新增后续全部业务表
-- 数据库：gblog（MySQL 8.0+，字符集 utf8mb4 / utf8mb4_0900_ai_ci）
-- 适用场景：库里已经有旧版 user、post 两张表（见 sql/create_table.sql），
--           本脚本把它们补到当前设计，并创建其余所有表。
--
-- 说明：
--   1. 可重复执行：加列 / 加索引前先查 information_schema，已存在则跳过；
--      新表统一 CREATE TABLE IF NOT EXISTS。
--   2. 只加列、不改列、不删列，不动任何存量数据。
--   3. 外键类字段（user_id / post_id / tag_id / message_id …）统一用 bigint，
--      与存量 user.id、post.id 的类型保持一致（不使用 unsigned 形式）。
--   4. user.tags、moment.images 用 json 类型存数组；
--      Java 侧用 String 承接即可，如需自动转 List 请在实体上配置 JSON TypeHandler。
--   5. user.tags 的所有可选标签由后端放在一个 json 文件里下发，不入库。
-- ============================================================

USE `gblog`;

-- ------------------------------------------------------------
-- 1. user：新增 tags（JSON 数组，一个用户可以存多个标签）
-- ------------------------------------------------------------
SET @col_exists := (SELECT COUNT(*)
                    FROM information_schema.COLUMNS
                    WHERE TABLE_SCHEMA = DATABASE()
                      AND TABLE_NAME = 'user'
                      AND COLUMN_NAME = 'tags');
SET @ddl := IF(@col_exists = 0,
               'ALTER TABLE `user` ADD COLUMN `tags` json DEFAULT NULL COMMENT ''用户标签，JSON 数组，如 ["Java","前端"]'' AFTER `profile`',
               'SELECT ''skip: user.tags already exists'' AS message');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 2. post：新增 category_id（一个帖子属于一个分类）
-- ------------------------------------------------------------
SET @col_exists := (SELECT COUNT(*)
                    FROM information_schema.COLUMNS
                    WHERE TABLE_SCHEMA = DATABASE()
                      AND TABLE_NAME = 'post'
                      AND COLUMN_NAME = 'category_id');
SET @ddl := IF(@col_exists = 0,
               'ALTER TABLE `post` ADD COLUMN `category_id` bigint DEFAULT NULL COMMENT ''分类ID，NULL为未分类'' AFTER `user_id`',
               'SELECT ''skip: post.category_id already exists'' AS message');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @idx_exists := (SELECT COUNT(*)
                    FROM information_schema.STATISTICS
                    WHERE TABLE_SCHEMA = DATABASE()
                      AND TABLE_NAME = 'post'
                      AND INDEX_NAME = 'idx_category_id');
SET @ddl := IF(@idx_exists = 0,
               'ALTER TABLE `post` ADD KEY `idx_category_id` (`category_id`)',
               'SELECT ''skip: post.idx_category_id already exists'' AS message');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ------------------------------------------------------------
-- 3. category：分类表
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
-- 4. tag：文章标签表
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
-- 5. post_tag：帖子 - 标签关联表（一篇文章可以有多个标签）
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
-- 6. moment：说说表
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
-- 7. moment_comment：说说评论表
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
-- 8. post_comment：帖子评论表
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
-- 9. guestbook_message：留言表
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
-- 10. guestbook_reply：留言回复表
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
-- 11. friend_link：友链表
-- status：0待审核 1已通过 2已拒绝 3已隐藏
-- is_online：1正常 0失效 NULL未检测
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
