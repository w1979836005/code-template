package com.gaoqiao.template.model.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import java.util.Date;
import lombok.Data;

/**
 * 帖子表
 * @TableName post
 */
@TableName(value = "post")
@Data
public class Post {
    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 发布用户ID
     */
    private Long userId;

    /**
     * 分类ID，NULL为未分类
     */
    private Long categoryId;

    /**
     * 标题
     */
    private String title;

    /**
     * 内容（Markdown内容，支持解析）
     */
    private String content;

    /**
     * 内容状态：0草稿 1已发布 2已下线
     */
    private Integer status;

    /**
     * 审核状态：0未提交 1待审核 2审核通过 3审核拒绝
     */
    private Integer auditStatus;

    /**
     * 审核意见/拒绝原因
     */
    private String auditRemark;

    /**
     * 审核人ID
     */
    private Long auditUserId;

    /**
     * 审核时间
     */
    private Date auditTime;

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

    /**
     * 逻辑删除：0未删 1已删
     */
    @TableLogic
    private Integer isDelete;
}