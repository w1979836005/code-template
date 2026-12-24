package com.gaoqiao.template.model.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import java.util.Date;
import lombok.Data;

/**
 * 留言回复表
 * @TableName guestbook_reply
 */
@TableName(value ="guestbook_reply")
@Data
public class GuestbookReply {
    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 留言ID
     */
    private Long messageId;

    /**
     * 回复用户ID（站内用户）
     */
    private Long userId;

    /**
     * 回复内容
     */
    private String content;

    /**
     * 父回复ID，NULL为顶级回复
     */
    private Long parentId;

    /**
     * 根回复ID，顶级回复为NULL
     */
    private Long rootId;

    /**
     * 回复哪个用户
     */
    private Long replyToUserId;

    /**
     * 状态：0待审核 1已通过 2已拒绝 3已隐藏
     */
    private Integer status;

    /**
     * 回复IP，兼容IPv6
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