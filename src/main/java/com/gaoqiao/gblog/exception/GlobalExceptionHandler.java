package com.gaoqiao.gblog.exception;

import com.gaoqiao.gblog.common.BaseResponse;
import com.gaoqiao.gblog.common.ErrorCode;
import com.gaoqiao.gblog.common.ResultUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常处理器
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler{
    @ExceptionHandler(Exception.class)
    public BaseResponse<Void> handleException(Exception e) {
        log.error("系统异常：", e);
        return ResultUtil.error(ErrorCode.SYSTEM_ERROR);
    }
}
