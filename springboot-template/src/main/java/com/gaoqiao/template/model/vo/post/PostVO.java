package com.gaoqiao.template.model.vo.post;

import lombok.Data;

import java.util.Date;

/**
 * 帖子视图（列表用，不含正文）
 */
@Data
public class PostVO {
    /**
     * 主键ID
     */
    private Long id;

    /**
     * 发布用户ID
     */
    private Long userId;

    /**
     * 标题
     */
    private String title;

    /**
     * 内容状态：0草稿 1已发布 2已下线
     */
    private Integer status;

    /**
     * 审核状态：0未提交 1待审核 2审核通过 3审核拒绝
     */
    private Integer auditStatus;

    /**
     * 摘要
     */
    private String summary;

    /**
     * 封面图URL
     */
    private String coverImage;

    /**
     * 发布时间
     */
    private Date publishedAt;

    /**
     * 浏览量
     */
    private Long viewCount;

    /**
     * 是否允许评论：0允许 1不允许
     */
    private Integer allowComment;

    /**
     * 可见性：0公开 1私密
     */
    private Integer visibility;

    /**
     * 创建时间
     */
    private Date createTime;

    /**
     * 更新时间
     */
    private Date updateTime;
}