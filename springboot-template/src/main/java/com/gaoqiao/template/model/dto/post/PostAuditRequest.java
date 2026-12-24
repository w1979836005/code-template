package com.gaoqiao.template.model.dto.post;

import lombok.Data;

/**
 * 管理员审核帖子请求体
 */
@Data
public class PostAuditRequest {
    /**
     * 主键ID
     */
    private Long id;

    /**
     * 是否审核通过：true通过（帖子发布） false拒绝（退回草稿）
     */
    private Boolean approved;

    /**
     * 审核意见：拒绝时必填，作为拒绝原因
     */
    private String remark;
}