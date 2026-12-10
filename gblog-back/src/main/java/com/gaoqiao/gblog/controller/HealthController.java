package com.gaoqiao.gblog.controller;

import com.gaoqiao.gblog.annotation.AuthCheck;
import com.gaoqiao.gblog.common.BaseResponse;
import com.gaoqiao.gblog.common.ResultUtil;
import com.gaoqiao.gblog.common.UserRoleEnum;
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
