package com.gaoqiao.gblog.model.dto.post;

import com.gaoqiao.gblog.common.PageRequest;
import lombok.Data;

@Data
public class PostQueryRequest extends PageRequest {
    /**
     * 发布用户ID
     */
    private Long userId;

    /**
     * 状态：0草稿 1已发布 2下线 3审核中
     */
    private Integer status;

    /**
     * 是否允许评论：0允许 1不允许
     */
    private Integer allowComment;

    /**
     * 可见性：0公开 1私密
     */
    private Integer visibility;
}
