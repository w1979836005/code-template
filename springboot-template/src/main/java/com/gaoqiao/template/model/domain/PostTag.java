package com.gaoqiao.template.model.domain;

import com.baomidou.mybatisplus.annotation.TableName;
import java.util.Date;
import lombok.Data;

/**
 * 帖子标签关联表
 * @TableName post_tag
 */
/**
 * 联合主键 (post_id, tag_id)：MyBatis-Plus 只支持单个 @TableId，这里两个字段都不标注，
 * 增删查统一用 QueryWrapper 按 postId / tagId 定位
 */
@TableName(value ="post_tag")
@Data
public class PostTag {
    /**
     * 帖子ID
     */
    private Long postId;

    /**
     * 标签ID
     */
    private Long tagId;

    /**
     * 创建时间
     */
    private Date createTime;
}