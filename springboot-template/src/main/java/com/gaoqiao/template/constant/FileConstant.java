package com.gaoqiao.template.constant;

import java.util.Set;

/**
 * 文件相关常量
 */
public interface FileConstant {
    /**
     * 用户头像
     */
    public static final String  FILE_TYPE_AVATAR = "avatar";

    /**
     * 其他
     */
    public static final String  FILE_TYPE_OTHER = "other";

    /**
     * 头像允许的扩展名：只允许图片
     */
    public static final Set<String> IMAGE_EXTENSIONS = Set.of("png", "jpg", "jpeg", "gif", "webp", "bmp");

    /**
     * 其他文件允许的扩展名：图片 + 常用文档 + 压缩包，脚本和可执行文件一律不放行
     */
    public static final Set<String> OTHER_EXTENSIONS = Set.of(
            "png", "jpg", "jpeg", "gif", "webp", "bmp",
            "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "md", "csv",
            "zip", "rar", "7z");

    /**
     * 落盘目录的日期格式，落盘结构为 type/yyyyMMdd/uuid.ext
     */
    public static final String DATE_DIR_PATTERN = "yyyyMMdd";
}
