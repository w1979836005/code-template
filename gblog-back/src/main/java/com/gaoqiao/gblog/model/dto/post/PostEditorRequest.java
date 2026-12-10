package com.gaoqiao.gblog.model.dto.post;

import lombok.Data;

/**
 * 用户编辑自己帖子的请求体
 * 只能改自己的帖子，状态只能保存草稿或发布
 */
@Data
public class PostEditorRequest {
    /**
     * 主键ID
     */
    private Long id;

    /**
     * 标题
     */
    private String title;

    /**
     * 内容（Markdown内容，支持解析）
     */
    private String content;

    /**
     * 状态：0草稿 1已发布
     */
    private Integer status;

    /**
     * 摘要
     */
    private String summary;

    /**
     * 封面图URL
     */
    private String coverImage;

    /**
     * 是否允许评论：0允许 1不允许
     */
    private Integer allowComment;

    /**
     * 可见性：0公开 1私密
     */
    private Integer visibility;
}
