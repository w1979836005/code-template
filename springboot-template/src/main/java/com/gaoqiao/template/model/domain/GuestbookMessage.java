package com.gaoqiao.template.model.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import java.util.Date;
import lombok.Data;

/**
 * 留言表
 * @TableName guestbook_message
 */
@TableName(value ="guestbook_message")
@Data
public class GuestbookMessage {
    /**
     * 留言ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 登录用户ID，匿名留言为NULL
     */
    private Long userId;

    /**
     * 留言者昵称，匿名必填
     */
    private String nickname;

    /**
     * 邮箱，可选，不公开
     */
    private String email;

    /**
     * 留言内容
     */
    private String content;

    /**
     * 留言IP，兼容IPv6
     */
    private String ip;

    /**
     * 状态：0待审核 1已通过 2已拒绝 3已隐藏
     */
    private Integer status;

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