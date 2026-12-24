package com.gaoqiao.template.model.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import java.util.Date;
import lombok.Data;

/**
 * 友链表
 * @TableName friend_link
 */
@TableName(value ="friend_link")
@Data
public class FriendLink {
    /**
     * 主键ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;

    /**
     * 站点名称
     */
    private String name;

    /**
     * 站点地址
     */
    private String url;

    /**
     * 站点描述
     */
    private String description;

    /**
     * 站点联系邮箱
     */
    private String email;

    /**
     * 排序值，越小越靠前
     */
    private int sortOrder;

    /**
     * 状态：0待审核 1已通过 2已拒绝 3已隐藏
     */
    private Integer status;

    /**
     * 站点是否可访问：1正常 0失效 NULL未检测
     */
    private Integer isOnline;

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