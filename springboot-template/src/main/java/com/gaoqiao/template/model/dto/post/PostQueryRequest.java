package com.gaoqiao.template.model.dto.post;

import com.gaoqiao.template.common.PageRequest;
import lombok.Data;

@Data
public class PostQueryRequest extends PageRequest {
    /**
     * 发布用户ID
     */
    private Long userId;

    /**
     * 内容状态：0草稿 1已发布 2已下线（仅管理员生效）
     */
    private Integer status;

    /**
     * 审核状态：0未提交 1待审核 2审核通过 3审核拒绝（仅管理员生效）
     */
    private Integer auditStatus;

    /**
     * 是否允许评论：0允许 1不允许
     */
    private Integer allowComment;

    /**
     * 可见性：0公开 1私密
     */
    private Integer visibility;
}