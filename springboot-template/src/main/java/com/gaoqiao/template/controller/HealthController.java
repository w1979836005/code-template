package com.gaoqiao.template.controller;

import com.gaoqiao.template.annotation.AuthCheck;
import com.gaoqiao.template.common.BaseResponse;
import com.gaoqiao.template.common.ResultUtil;
import com.gaoqiao.template.common.UserRoleEnum;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 健康检查控制器
 */
@RestController
public class HealthController {
    /**
     * 健康检查
     * @return
     */
    @GetMapping("/health")
    @AuthCheck(userRole = UserRoleEnum.GUEST)
    public BaseResponse<String> healthCheck() {
        return ResultUtil.success("服务正常...");
    }
}
