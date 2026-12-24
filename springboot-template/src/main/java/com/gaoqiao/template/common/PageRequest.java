package com.gaoqiao.template.common;

import lombok.Data;

/**
 * 通用分页请求体
 */
@Data
public class PageRequest {

    /**
     * 页码（默认1）
     */
    private int page = 1;

    /**
     * 每页数量（默认10）
     */
    private int pageSize = 10;

    /**
     * 搜索关键词
     */
    private String keyword;
}
