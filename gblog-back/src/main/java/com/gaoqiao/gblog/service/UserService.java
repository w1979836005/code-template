package com.gaoqiao.gblog.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.gaoqiao.gblog.common.DeleteRequest;
import com.gaoqiao.gblog.common.PageResult;
import com.gaoqiao.gblog.model.domain.User;
import com.gaoqiao.gblog.model.dto.user.UserAddRequest;
import com.gaoqiao.gblog.model.dto.user.UserEditorRequest;
import com.gaoqiao.gblog.model.dto.user.UserLoginRequest;
import com.gaoqiao.gblog.model.dto.user.UserRegisterRequest;
import com.gaoqiao.gblog.model.dto.user.UserQueryRequest;
import com.gaoqiao.gblog.model.dto.user.UserUpdateRequest;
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


    /**
     * 删除用户
     * @param deleteRequest 删除请求体
     */
    void deleteUser(DeleteRequest deleteRequest);

    /**
     * 更新用户
     * @param userUpdateRequest 用户更新请求体
     * @return 更新后的VO
     */
    UserVO updateUser(UserUpdateRequest userUpdateRequest);

    /**
     * 用户编辑自己的资料
     * @param userId 当前登录用户id
     * @param userEditorRequest 用户编辑请求体
     * @return 编辑后的VO
     */
    UserVO editorUser(Long userId, UserEditorRequest userEditorRequest);

    /**
     * 分页查询用户
     * @param userQueryRequest 用户查询请求体
     * @return 分页结果
     */
    PageResult<UserVO> listUser(UserQueryRequest userQueryRequest);
}
