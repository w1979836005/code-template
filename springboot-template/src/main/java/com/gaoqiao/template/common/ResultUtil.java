package com.gaoqiao.template.common;

/**
 * 请求返回工具类
 */
public class ResultUtil {
    /**
     * 成功方法(携带数据)
     */
    public static <T>  BaseResponse<T> success(T data) {
        return new BaseResponse<>(ErrorCode.SUCCESS.getCode(), data,ErrorCode.SUCCESS.getMessage());
    }
    /**
     * 成功方法(不携带数据)
     */
    public static <T>  BaseResponse<T> success() {
        return new BaseResponse<>(ErrorCode.SUCCESS.getCode(), null,ErrorCode.SUCCESS.getMessage());
    }

    /**
     * 失败方法(直接传入枚举)
     */
    public static <T> BaseResponse<T> error(ErrorCode errorCode) {
        return new BaseResponse<>(errorCode.getCode(), null, errorCode.getMessage());
    }

    /**
     * 失败方法(直接传入枚举，自定义错误信息)
     */
    public static <T> BaseResponse<T> error(ErrorCode errorCode, String message) {
        return new BaseResponse<>(errorCode.getCode(), null, message);
    }

}
