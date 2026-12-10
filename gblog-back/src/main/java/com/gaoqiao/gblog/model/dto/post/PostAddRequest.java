package com.gaoqiao.gblog.model.dto.post;

import lombok.Data;

@Data
public class PostAddRequest {
    /**
     * 标题
     */
    private String title;

    /**
     * 内容（Markdown内容，支持解析）
     */
    private String content;

    /**
     * 状态：0草稿 1已发布 3审核中（不传默认草稿）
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
     * 是否允许评论：0允许 1不允许（不传默认允许）
     */
    private Integer allowComment;

    /**
     * 可见性：0公开 1私密（不传默认公开）
     */
    private Integer visibility;
}
