package com.gaoqiao.template.model.dto.post;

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

    /**
     * 是否提交审核：true提交审核（审核开关关闭时直接发布） false保存草稿（不传默认保存草稿）
     * 内容状态、审核状态由后端按流转规则计算，前端不能直接指定
     */
    private Boolean submitAudit;
}