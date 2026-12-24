package com.gaoqiao.template.controller;

import com.gaoqiao.template.annotation.AuthCheck;
import com.gaoqiao.template.common.*;
import com.gaoqiao.template.model.dto.user.*;
import com.gaoqiao.template.model.vo.user.UserLoginVO;
import com.gaoqiao.template.model.vo.user.UserVO;
import com.gaoqiao.template.service.UserService;
import com.gaoqiao.template.utils.AuthUtil;
import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

/**
 * 用户控制器
 */
@Slf4j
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
        log.info("用户登录请求：account={}", userLoginRequest.getUserAccount());
        UserLoginVO userLoginVO = userService.userLogin(userLoginRequest);
        log.info("用户登录完成：userId={}, account={}, username={}",
                userLoginVO.getUserVO().getId(), userLoginVO.getUserVO().getUserAccount(), userLoginVO.getUserVO().getUsername());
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
        log.info("用户注册请求：account={}", userRegisterRequest.getUserAccount());
        UserVO userVO = userService.userRegister(userRegisterRequest);
        log.info("用户注册完成：userId={}, account={}", userVO.getId(), userVO.getUserAccount());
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
        LoginUser loginUser = userService.requireLoginUser();
        log.info("用户退出登录：userId={}, account={}", loginUser.getUserId(), loginUser.getUserAccount());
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
        LoginUser loginUser = userService.requireLoginUser();
        log.info("查询当前登录用户：userId={}, account={}, username={}",
                loginUser.getUserId(), loginUser.getUserAccount(), loginUser.getUsername());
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
        LoginUser operator = userService.requireLoginUser();
        log.info("新增用户请求：operatorId={}, account={}, targetAccount={}, role={}",
                operator.getUserId(), operator.getUserAccount(),
                userAddRequest.getUserAccount(), userAddRequest.getUserRole());
        UserVO userVO = userService.addUser(userAddRequest);
        log.info("新增用户完成：userId={}, account={}", userVO.getId(), userVO.getUserAccount());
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
        LoginUser operator = userService.requireLoginUser();
        log.info("删除用户请求：operatorId={}, account={}, targetId={}",
                operator.getUserId(), operator.getUserAccount(), deleteRequest.getId());
        userService.deleteUser(deleteRequest);
        log.info("删除用户完成：targetId={}", deleteRequest.getId());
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
        LoginUser operator = userService.requireLoginUser();
        log.info("更新用户请求：operatorId={}, account={}, targetId={}",
                operator.getUserId(), operator.getUserAccount(), userUpdateRequest.getId());
        UserVO userVO = userService.updateUser(userUpdateRequest);
        log.info("更新用户完成：targetId={}, username={}", userVO.getId(), userVO.getUsername());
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
        LoginUser loginUser = userService.requireLoginUser();
        log.info("用户编辑资料请求：userId={}, account={}, username={}",
                loginUser.getUserId(), loginUser.getUserAccount(), loginUser.getUsername());
        UserVO userVO = userService.editorUser(loginUser.getUserId(), userEditorRequest);
        log.info("用户编辑资料完成：userId={}", userVO.getId());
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
        LoginUser loginUser = userService.requireLoginUser();
        log.info("分页查询用户：operatorId={}, account={}, page={}, pageSize={}, keyword={}",
                loginUser.getUserId(), loginUser.getUserAccount(),
                userQueryRequest.getPage(), userQueryRequest.getPageSize(), userQueryRequest.getKeyword());
        PageResult<UserVO> pageResult = userService.listUser(userQueryRequest);
        log.info("分页查询用户完成：total={}, records={}", pageResult.getTotal(), pageResult.getRecords().size());
        return ResultUtil.success(pageResult);
    }
}
