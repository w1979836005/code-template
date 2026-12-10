package com.gaoqiao.gblog.controller;

import com.gaoqiao.gblog.annotation.AuthCheck;
import com.gaoqiao.gblog.common.*;
import com.gaoqiao.gblog.exception.BusinessException;
import com.gaoqiao.gblog.model.dto.user.*;
import com.gaoqiao.gblog.model.vo.user.UserLoginVO;
import com.gaoqiao.gblog.model.vo.user.UserVO;
import com.gaoqiao.gblog.service.UserService;
import com.gaoqiao.gblog.utils.AuthUtil;
import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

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
    @AuthCheck(userRole = UserRoleEnum.GUEST)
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
    @AuthCheck(userRole = UserRoleEnum.GUEST)
    public BaseResponse<UserVO> userRegister(@RequestBody UserRegisterRequest userRegisterRequest) {
        UserVO userVO = userService.userRegister(userRegisterRequest);
        return ResultUtil.success(userVO);
    }

    /**
     * 用户注册
     * @param request http请求
     * @return 用户视图
     */
    @PostMapping("/logout")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<Void> userLogout(HttpServletRequest request) {
        userService.userLogout(AuthUtil.getToken(request));
        return ResultUtil.success();
    }

    /**
     * 获取当前登录用户
     * @return 登录用户VO
     */
    @GetMapping("/current")
    @AuthCheck
    public BaseResponse<UserVO> getCurrentUser() {
        LoginUser loginUser = AuthUtil.getLoginUser();
        if (loginUser == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        return ResultUtil.success(userService.getCurrentUser(loginUser.getUserId()));
    }

    /**
     * 新增用户
     * @param userAddRequest 用户新增请求体
     * @return 用户视图
     */
    @PostMapping("/add")
    @AuthCheck(userRole = UserRoleEnum.ADMIN)
    public BaseResponse<UserVO> addUser(@RequestBody UserAddRequest userAddRequest) {
        UserVO userVO = userService.addUser(userAddRequest);
        return ResultUtil.success(userVO);
    }

    /**
     * 删除用户
     * @param deleteRequest 删除请求体
     * @return 是否成功
     */
    @DeleteMapping("/delete")
    @AuthCheck(userRole = UserRoleEnum.ADMIN)
    public BaseResponse<Void> deleteUser(@RequestBody DeleteRequest deleteRequest) {
        userService.deleteUser(deleteRequest);
        return ResultUtil.success();
    }


    /**
     * 更新用户
     * @param userUpdateRequest 用户更新请求体
     * @return 用户视图
     */
    @PostMapping("/update")
    @AuthCheck(userRole = UserRoleEnum.ADMIN)
    public BaseResponse<UserVO> updateUser(@RequestBody UserUpdateRequest userUpdateRequest) {
        UserVO userVO = userService.updateUser(userUpdateRequest);
        return ResultUtil.success(userVO);
    }

    /**
     * 用户编辑自己的资料（只能改自己）
     * @param userEditorRequest 用户编辑请求体
     * @return 用户视图
     */
    @PostMapping("/editor")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<UserVO> editorUser(@RequestBody UserEditorRequest userEditorRequest) {
        //当前登录用户id从token里取，不信任前端传参
        LoginUser loginUser = AuthUtil.getLoginUser();
        if(loginUser == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        UserVO userVO = userService.editorUser(loginUser.getUserId(), userEditorRequest);
        return ResultUtil.success(userVO);
    }


    /**
     * 查询用户
     * @param userQueryRequest 用户查询请求体
     * @return 查询请求体
     */
    @PostMapping("/list")
    @AuthCheck(userRole = UserRoleEnum.ADMIN)
    public BaseResponse<PageResult<UserVO>> listUser(@RequestBody UserQueryRequest userQueryRequest) {
        PageResult<UserVO> pageResult = userService.listUser(userQueryRequest);
        return ResultUtil.success(pageResult);
    }
}
