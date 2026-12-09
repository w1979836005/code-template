package com.gaoqiao.gblog.controller;

import com.gaoqiao.gblog.common.BaseResponse;
import com.gaoqiao.gblog.common.ResultUtil;
import com.gaoqiao.gblog.model.dto.user.UserLoginRequest;
import com.gaoqiao.gblog.model.dto.user.UserRegisterRequest;
import com.gaoqiao.gblog.model.vo.user.UserLoginVO;
import com.gaoqiao.gblog.model.vo.user.UserVO;
import com.gaoqiao.gblog.service.UserService;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 用户控制器
 */
@RestController
@RequestMapping("/user")
public class UserController {
    @Resource
    private UserService userService;
    /**
     * 用户登录
     * @param userLoginRequest 用户登录请求体
     * @return 用户登录视图
     */
    @PostMapping("/login")
    public BaseResponse<UserLoginVO> userLogin(@RequestBody UserLoginRequest userLoginRequest) {
        UserLoginVO userLoginVO = userService.userLogin(userLoginRequest);
        return ResultUtil.success(userLoginVO);
    }

    /**
     * 用户注册
     * @param userRegisterRequest 用户注册请求体
     * @return 用户视图
     */
    @PostMapping("/register")
    public BaseResponse<UserVO> userRegister(@RequestBody UserRegisterRequest userRegisterRequest) {
        UserVO userVO = userService.userRegister(userRegisterRequest);
        return ResultUtil.success(userVO);
    }
}
