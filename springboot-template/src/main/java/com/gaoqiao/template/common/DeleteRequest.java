package com.gaoqiao.template.common;

import lombok.Data;

/**
 * 通用删除请求体
 */
@Data
public class DeleteRequest {
    /**
     * 删除请求id
     */
    private Long id;
}
