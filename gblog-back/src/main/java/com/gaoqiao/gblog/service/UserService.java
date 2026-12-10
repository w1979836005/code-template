package com.gaoqiao.gblog.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.gaoqiao.gblog.model.domain.User;
import com.gaoqiao.gblog.model.dto.user.UserAddRequest;
import com.gaoqiao.gblog.model.dto.user.UserLoginRequest;
import com.gaoqiao.gblog.model.dto.user.UserRegisterRequest;
import com.gaoqiao.gblog.model.vo.user.UserLoginVO;
import com.gaoqiao.gblog.model.vo.user.UserVO;
import jakarta.servlet.http.HttpServletRequest;

/**
* @author wangm
* @description 针对表【user(用户表)】的数据库操作Service
* @createDate 2026-12-09 14:23:09
*/
public interface UserService extends IService<User> {
    public static final String SALT = "gaoqiao";

    /**
     * 用户登录
     * @param userLoginRequest 注册请求体
     * @return 登录用户视图
     */
    UserLoginVO userLogin(UserLoginRequest userLoginRequest);

    /**
     * 用户注册
     * @param userRegisterRequest 注册请求体
     * @return 用户视图
     */
     UserVO userRegister(UserRegisterRequest userRegisterRequest);


    /**
     * 退出登录
     * @param token token
     */
     void userLogout(String token);

    /**
     * 获取等单登录用户
     * @param userId userId
     * @return VO
     */
    UserVO getCurrentUser(Long userId);


    /**
     * 新增用户
     * @param userAddRequest 用户新增请求体
     * @return UserVO
     */
    UserVO addUser(UserAddRequest userAddRequest);
}
