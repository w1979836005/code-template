package com.gaoqiao.template.common;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ErrorCode {
    // ================= 成功 =================
    SUCCESS(0, "操作成功"),

    // ================= 通用/服务端错误 =================
    ERROR(50000, "操作失败"),       // 改成了 5 开头
    SYSTEM_ERROR(50001, "系统内部异常"),

    // ================= 客户端错误 =================
    PARAM_ERROR(40000, "参数校验失败"),

    // 认证相关 (让 401 专属于登录)
    NOT_LOGIN(40100, "未登录或Token已过期"),

    NO_PERMISSION(40300, "无权限访问"),
    NOT_FOUND(40400, "请求的资源不存在"),

    // 业务错误
    USER_NOT_EXIST(10001, "用户不存在"),
    PASSWORD_ERROR(10002, "密码错误"),
    USER_BANNED(10003, "账号已被封禁"),

    // 文件相关
    FILE_TYPE_NOT_ALLOWED(20001, "文件类型不支持"),
    FILE_SIZE_EXCEEDED(20002, "文件大小超出限制"),
    FILE_UPLOAD_ERROR(20003, "文件上传失败");

    /**
     * 错误码
     */
    private final int code;

    /**
     * 详细信息
     */
    private final  String message;
}
