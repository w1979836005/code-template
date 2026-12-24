package com.gaoqiao.template.model.dto.post;

import lombok.Data;

/**
 * 用户编辑自己帖子的请求体
 * 只能改自己的帖子，状态流转走提交审核、审核、下线各自的接口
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

    /**
     * 是否提交审核：true提交审核（审核开关关闭时直接发布） false保存草稿（退回未提交）
     * 不传只改内容，内容状态和审核状态保持不变
     */
    private Boolean submitAudit;
}