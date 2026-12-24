package com.gaoqiao.template.model.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import java.util.Date;
import lombok.Data;

/**
 * 说说表
 * @TableName moment
 */
@TableName(value ="moment")
@Data
public class Moment {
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
     * 说说内容
     */
    private String content;

    /**
     * 可见性：1公开 2仅自己
     */
    private Integer visibility;

    /**
     * 状态：1正常 0隐藏/审核中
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

    /**
     * 图片数组（JSON，如 ["/files/a.png"]）
     */
    private String images;
}