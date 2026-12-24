package com.gaoqiao.template.constant;

/**
 * 帖子相关常量
 * status：内容状态；audit_status：审核状态；两个字段互相独立
 */
public interface PostConstant {

    /**
     * 内容状态：草稿
     */
    public static final int STATUS_DRAFT = 0;

    /**
     * 内容状态：已发布
     */
    public static final int STATUS_PUBLISHED = 1;

    /**
     * 内容状态：已下线
     */
    public static final int STATUS_OFFLINE = 2;

    /**
     * 审核状态：未提交
     */
    public static final int AUDIT_STATUS_NOT_SUBMITTED = 0;

    /**
     * 审核状态：待审核
     */
    public static final int AUDIT_STATUS_PENDING = 1;

    /**
     * 审核状态：审核通过
     */
    public static final int AUDIT_STATUS_PASSED = 2;

    /**
     * 审核状态：审核拒绝
     */
    public static final int AUDIT_STATUS_REJECTED = 3;

    /**
     * 可见性：公开
     */
    public static final int VISIBILITY_PUBLIC = 0;

    /**
     * 可见性：私密
     */
    public static final int VISIBILITY_PRIVATE = 1;

    /**
     * 是否允许评论：允许
     */
    public static final int ALLOW_COMMENT_YES = 0;

    /**
     * 是否允许评论：不允许
     */
    public static final int ALLOW_COMMENT_NO = 1;

    /**
     * 逻辑删除：未删除
     */
    public static final int NOT_DELETED = 0;

    /**
     * 逻辑删除：已删除
     */
    public static final int DELETED = 1;

    /**
     * 审核意见最大长度（对应 audit_remark 字段 varchar(500)）
     */
    public static final int AUDIT_REMARK_MAX_LENGTH = 500;

    /**
     * 标题最大长度
     */
    public static final int TITLE_MAX_LENGTH = 200;

    /**
     * 摘要最大长度
     */
    public static final int SUMMARY_MAX_LENGTH = 500;

    /**
     * 封面图URL最大长度
     */
    public static final int COVER_IMAGE_MAX_LENGTH = 512;
}