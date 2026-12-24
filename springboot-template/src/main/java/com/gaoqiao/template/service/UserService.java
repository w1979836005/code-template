package com.gaoqiao.template.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.gaoqiao.template.common.DeleteRequest;
import com.gaoqiao.template.common.PageResult;
import com.gaoqiao.template.model.domain.User;
import com.gaoqiao.template.model.dto.user.LoginUser;
import com.gaoqiao.template.model.dto.user.UserAddRequest;
import com.gaoqiao.template.model.dto.user.UserEditorRequest;
import com.gaoqiao.template.model.dto.user.UserLoginRequest;
import com.gaoqiao.template.model.dto.user.UserRegisterRequest;
import com.gaoqiao.template.model.dto.user.UserQueryRequest;
import com.gaoqiao.template.model.dto.user.UserUpdateRequest;
import com.gaoqiao.template.model.vo.user.UserLoginVO;
import com.gaoqiao.template.model.vo.user.UserVO;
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
     * 获取当前登录用户（未登录返回null）
     * @return 当前登录用户
     */
    LoginUser getLoginUser();

    /**
     * 获取当前登录用户（未登录直接抛NOT_LOGIN异常）
     * @return 当前登录用户
     */
    LoginUser requireLoginUser();

    /**
     * 当前请求人是不是管理员（未登录按游客处理）
     * @return 是否管理员
     */
    boolean isAdmin();

    /**
     * 指定登录用户是不是管理员（为空按游客处理）
     * @param loginUser 登录用户
     * @return 是否管理员
     */
    boolean isAdmin(LoginUser loginUser);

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
