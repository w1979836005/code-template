package com.gaoqiao.gblog.model.dto.post;

import lombok.Data;

/**
 * 管理员修改帖子请求体
 * 作者归属不能改，其余字段传了才改
 */
@Data
public class PostUpdateRequest {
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
     * 状态：0草稿 1已发布 2下线 3审核中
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
