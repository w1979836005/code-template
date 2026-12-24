package com.gaoqiao.template.model.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import java.util.Date;
import lombok.Data;

/**
 * 帖子评论表
 * @TableName post_comment
 */
@TableName(value ="post_comment")
@Data
public class PostComment {
    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 帖子ID
     */
    private Long postId;

    /**
     * 评论用户ID
     */
    private Long userId;

    /**
     * 评论内容
     */
    private String content;

    /**
     * 父评论ID，NULL为顶级评论
     */
    private Long parentId;

    /**
     * 根评论ID，顶级评论为NULL
     */
    private Long rootId;

    /**
     * 回复哪个用户
     */
    private Long replyToUserId;

    /**
     * 状态：1正常 0隐藏
     */
    private Integer status;

    /**
     * 评论IP，兼容IPv6
     */
    private String ip;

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