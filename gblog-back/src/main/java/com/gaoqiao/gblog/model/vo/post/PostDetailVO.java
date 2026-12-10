package com.gaoqiao.gblog.model.vo.post;

import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 帖子详情视图（在列表视图基础上带上正文）
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class PostDetailVO extends PostVO {
    /**
     * 内容（Markdown内容，支持解析）
     */
    private String content;
}
