package com.gaoqiao.gblog.model.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.io.Serializable;
import java.util.Date;
import lombok.Data;

/**
 * 帖子表
 * @TableName post
 */
@TableName(value ="post")
@Data
public class Post implements Serializable {
    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 发布用户ID
     */
    private Long user_id;

    /**
     * 标题
     */
    private String title;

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
    private String cover_image;

    /**
     * 发布时间
     */
    private Date published_at;

    /**
     * 浏览量
     */
    private Long view_count;

    /**
     * 是否允许评论：0允许 1不允许
     */
    private Integer allow_comment;

    /**
     * 可见性：0公开 1私密
     */
    private Integer visibility;

    /**
     * 创建时间
     */
    private Date create_time;

    /**
     * 更新时间
     */
    private Date update_time;

    /**
     * 逻辑删除：0未删 1已删
     */
    private Integer is_delete;

    /**
     * 内容（Markdown内容，支持解析）
     */
    private String content;

    @TableField(exist = false)
    private static final long serialVersionUID = 1L;
}