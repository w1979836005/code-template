package com.gaoqiao.template.model.vo.post;

import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.Date;

/**
 * 帖子详情视图（在列表视图基础上带上正文和审核明细）
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class PostDetailVO extends PostVO {
    /**
     * 内容（Markdown内容，支持解析）
     */
    private String content;

    /**
     * 审核意见/拒绝原因
     */
    private String auditRemark;

    /**
     * 审核人ID
     */
    private Long auditUserId;

    /**
     * 审核时间
     */
    private Date auditTime;
}