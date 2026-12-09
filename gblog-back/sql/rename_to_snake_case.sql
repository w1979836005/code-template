-- gblog: 驼峰列名 -> 下划线列名
-- MySQL 8.0+ 的 RENAME COLUMN 会保留列类型、默认值、注释、以及索引对列的引用
USE gblog;

-- ===== post =====
ALTER TABLE post RENAME COLUMN userId     TO user_id;
ALTER TABLE post RENAME COLUMN createTime TO create_time;
ALTER TABLE post RENAME COLUMN updateTime TO update_time;
ALTER TABLE post RENAME COLUMN isDelete   TO is_delete;

-- ===== user =====
ALTER TABLE user RENAME COLUMN userAvatar   TO user_avatar;
ALTER TABLE user RENAME COLUMN userAccount  TO user_account;
ALTER TABLE user RENAME COLUMN userPassword TO user_password;
ALTER TABLE user RENAME COLUMN userRole     TO user_role;
ALTER TABLE user RENAME COLUMN createTime   TO create_time;
ALTER TABLE user RENAME COLUMN updateTime   TO update_time;
ALTER TABLE user RENAME COLUMN isDelete     TO is_delete;

-- ===== 回滚（如需还原）=====
-- ALTER TABLE post RENAME COLUMN user_id       TO userId,
--                  RENAME COLUMN create_time   TO createTime,
--                  RENAME COLUMN update_time   TO updateTime,
--                  RENAME COLUMN is_delete     TO isDelete;
-- ALTER TABLE user RENAME COLUMN user_avatar   TO userAvatar,
--                  RENAME COLUMN user_account  TO userAccount,
--                  RENAME COLUMN user_password TO userPassword,
--                  RENAME COLUMN user_role     TO userRole,
--                  RENAME COLUMN create_time   TO createTime,
--                  RENAME COLUMN update_time   TO updateTime,
--                  RENAME COLUMN is_delete     TO isDelete;
-- ===== 索引名也统一为下划线（只换名字，不重建索引）=====
ALTER TABLE post RENAME INDEX idx_userId             TO idx_user_id;
ALTER TABLE post RENAME INDEX idx_status_publishedAt TO idx_status_published_at;
ALTER TABLE user RENAME INDEX uk_userAccount         TO uk_user_account;

-- ===== 索引改名回滚 =====
-- ALTER TABLE post RENAME INDEX idx_user_id TO idx_userId,
--                  RENAME INDEX idx_status_published_at TO idx_status_publishedAt;
-- ALTER TABLE user RENAME INDEX uk_user_account TO uk_userAccount;