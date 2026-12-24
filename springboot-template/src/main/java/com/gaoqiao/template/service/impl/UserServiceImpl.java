package com.gaoqiao.template.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.template.cache.TokenCache;
import com.gaoqiao.template.common.DeleteRequest;
import com.gaoqiao.template.common.ErrorCode;
import com.gaoqiao.template.common.PageResult;
import com.gaoqiao.template.common.UserRoleEnum;
import com.gaoqiao.template.constant.UserConstant;
import com.gaoqiao.template.exception.BusinessException;
import com.gaoqiao.template.model.domain.User;
import com.gaoqiao.template.model.dto.user.*;
import com.gaoqiao.template.model.vo.user.UserLoginVO;
import com.gaoqiao.template.model.vo.user.UserVO;
import com.gaoqiao.template.service.UserService;
import com.gaoqiao.template.mapper.UserMapper;
import com.gaoqiao.template.utils.JwtUtil;
import com.gaoqiao.template.utils.AuthUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
* @author wangm
* @description 针对表【user(用户表)】的数据库操作Service实现
* @createDate 2026-12-09 14:23:09
*/
@Slf4j
@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User>
    implements UserService{
    /**
     * 用户登录服务
     * @param userLoginRequest 注册请求体
     * @return 用户登录请求体
     */
    @Override
    public UserLoginVO userLogin(UserLoginRequest userLoginRequest) {
        //校验请求参数
        validateLoginRequest(userLoginRequest);
        log.info("用户登录开始：account={}", userLoginRequest.getUserAccount());
        //查库是否有当前用户（账号=账号）
        User user = getUserByUserAccount(userLoginRequest.getUserAccount());

        if(user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        //校验密码
        String encryptPassword = encodePassword(userLoginRequest.getUserPassword());
        if(!encryptPassword.equals(user.getUserPassword())) {
            throw new BusinessException(ErrorCode.PASSWORD_ERROR);
        }
        //校验封号状态
        if(user.getStatus() != null && user.getStatus() == 1) {
            throw new BusinessException(ErrorCode.USER_BANNED);
        }
        //登录成功生成token存入内存（默认48小时过期），返回响应体
        String token = JwtUtil.generateToken(user.getId(), user.getUserAccount(),user.getUserRole());
        //存入cache
        TokenCache.put(token, new LoginUser(user.getId(),user.getUserAccount(),user.getUserRole(),user.getUsername()));
        log.info("用户登录成功：userId={}, account={}, role={}, username={}",
                user.getId(), user.getUserAccount(), user.getUserRole(), user.getUsername());

        //封装VO返回(脱敏)
        UserLoginVO userLoginVO = new UserLoginVO();
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(user, userVO);
        userLoginVO.setToken(token);
        userLoginVO.setUserVO(userVO);
        return userLoginVO;
    }

    @Override
    public UserVO userRegister(UserRegisterRequest userRegisterRequest) {
        //校验请求参数
        log.info("用户注册开始：account={}", userRegisterRequest.getUserAccount());
        validateRegisterRequest(userRegisterRequest);
        //查库确认是否用户已注册（查询账号）
        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(User::getUserAccount, userRegisterRequest.getUserAccount());
        long count = this.count(queryWrapper);

        if(count > 0) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该账号已存在");
        }
        //新增用户在库并且返回数据
        User user = new User();
        //设置账号
        user.setUserAccount(userRegisterRequest.getUserAccount());
        //设置密码
        String encryptPassword = encodePassword(userRegisterRequest.getUserPassword());
        user.setUserPassword(encryptPassword);
        //入库
        //入库（唯一索引兜底：逻辑删除过的账号仍然占着账号，这里统一转成友好提示）
        try {
            this.save(user);
            log.info("注册信息已入库：userId={}, account={}", user.getId(), user.getUserAccount());
        } catch (DuplicateKeyException e) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该账号已存在");
        }
        //脱敏返回
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(user, userVO);
        return userVO;
    }

    @Override
    public void userLogout(String token) {
        if (!StringUtils.hasText(token)) {
            // token 都没有，说明本来就没登录，直接当成功（幂等），不要抛 PARAM_ERROR
            return;
        }
        TokenCache.remove(token);
        log.info("用户退出登录，token 已从缓存移除");
    }

    @Override
    public UserVO getCurrentUser(Long userId) {
        if (userId == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        User user = this.getById(userId);
        log.debug("查询用户资料：userId={}", userId);
        if (user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(user, userVO);
        return userVO;
    }

    @Override
    public LoginUser getLoginUser() {
        return AuthUtil.getLoginUser();
    }

    @Override
    public LoginUser requireLoginUser() {
        LoginUser loginUser = AuthUtil.getLoginUser();
        if(loginUser == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        return loginUser;
    }

    @Override
    public boolean isAdmin() {
        return isAdmin(AuthUtil.getLoginUser());
    }

    @Override
    public boolean isAdmin(LoginUser loginUser) {
        return loginUser != null && UserRoleEnum.of(loginUser.getUserRole()).satisfy(UserRoleEnum.ADMIN);
    }

    @Override
    public UserVO addUser(UserAddRequest userAddRequest) {
        //校验请求参数
        validateAddRequest(userAddRequest);
        log.info("新增用户开始：account={}, role={}", userAddRequest.getUserAccount(), userAddRequest.getUserRole());
        //查库是否已有当前账户的用户
        if(getUserByUserAccount(userAddRequest.getUserAccount()) != null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该账号已存在");
        }
        //构建入库user
        User user = new User();
        user.setUsername(userAddRequest.getUsername());
        user.setUserAvatar(userAddRequest.getUserAvatar());
        user.setGender(userAddRequest.getGender());
        user.setProfile(userAddRequest.getProfile());
        user.setUserAccount(userAddRequest.getUserAccount());
        user.setPhone(userAddRequest.getPhone());
        user.setEmail(userAddRequest.getEmail());
        //密码加密加盐
        user.setUserPassword(encodePassword(userAddRequest.getUserPassword()));
        // 角色：只允许 user / admin，且不可设置为超级管理员
        String roleCode = userAddRequest.getUserRole();
        UserRoleEnum targetRole = UserRoleEnum.of(
                StringUtils.hasText(roleCode) ? roleCode : UserRoleEnum.USER.getCode());

        if (targetRole == UserRoleEnum.GUEST || targetRole == UserRoleEnum.SUPERADMIN) {
            // GUEST 有两种来源：传了非法值（of 兜底成 GUEST），或直接传 "guest"
            throw new BusinessException(ErrorCode.PARAM_ERROR, "角色不合法，只能是 user 或 admin");
        }
        user.setUserRole(targetRole.getCode());

        //入库
        //入库（唯一索引兜底：逻辑删除过的账号仍然占着账号，这里统一转成友好提示）
        try {
            this.save(user);
        } catch (DuplicateKeyException e) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该账号已存在");
        }
        log.info("新增用户完成：userId={}, account={}, role={}", user.getId(), user.getUserAccount(), user.getUserRole());

        //构建返回对象
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(user, userVO);
        return userVO;
    }

    @Override
    public void deleteUser(DeleteRequest deleteRequest) {
        if(deleteRequest == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,"请求参数为空");
        }
        Long id = deleteRequest.getId();
        if(id == null || id < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,"请求参数错误");
        }
        //查询目标用户，并校验当前操作者能不能动他
        User target = this.getById(id);
        if(target == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        validateOperable(target);
        log.info("删除用户：targetId={}, targetAccount={}", target.getId(), target.getUserAccount());
        //逻辑删除
        boolean result = this.removeById(id);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR,"删除失败");
        }
        //删除后让该用户所有token失效
        TokenCache.removeByUserId(id);
        log.info("用户已逻辑删除，相关 token 已失效：targetId={}", id);
    }

    /**
     * 校验当前操作者能否操作目标用户
     * 不能操作自己，也不能操作等级不低于自己的账号（admin 动不了 superadmin，同级也互相动不了）
     * @param target 目标用户
     */
    private void validateOperable(User target) {
        LoginUser operator = requireLoginUser();
        //不能操作自己
        if(target.getId().equals(operator.getUserId())) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "不能操作自己的账号");
        }
        //操作者等级必须高于目标
        UserRoleEnum operatorRole = UserRoleEnum.of(operator.getUserRole());
        UserRoleEnum targetRole = UserRoleEnum.of(target.getUserRole());
        if(operatorRole.getLevel() <= targetRole.getLevel()) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);
        }
    }

    @Override
    public UserVO updateUser(UserUpdateRequest userUpdateRequest) {
        //校验请求参数
        validateUpdateRequest(userUpdateRequest);
        log.info("更新用户开始：targetId={}", userUpdateRequest.getId());
        //查询数据库是否有该id的用户
        User exit = this.getById(userUpdateRequest.getId());
        if(exit == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        //校验当前操作者能否操作目标用户（不能动自己，也不能动等级不低于自己的账号）
        validateOperable(exit);
        //构建更新对象：只设置前端传递的字段，未传的字段不会被拼进SQL（MyBatis-Plus 默认忽略 null 字段）
        User updateUser = new User();
        updateUser.setId(userUpdateRequest.getId());

        if(StringUtils.hasText(userUpdateRequest.getUsername())) {
            updateUser.setUsername(userUpdateRequest.getUsername());
        }
        if(StringUtils.hasText(userUpdateRequest.getUserAvatar())) {
            updateUser.setUserAvatar(userUpdateRequest.getUserAvatar());
        }
        if(userUpdateRequest.getGender() != null) {
            updateUser.setGender(userUpdateRequest.getGender());
        }
        if(StringUtils.hasText(userUpdateRequest.getProfile())) {
            updateUser.setProfile(userUpdateRequest.getProfile());
        }
        if(StringUtils.hasText(userUpdateRequest.getPhone())) {
            updateUser.setPhone(userUpdateRequest.getPhone());
        }
        if(StringUtils.hasText(userUpdateRequest.getEmail())) {
            updateUser.setEmail(userUpdateRequest.getEmail());
        }
        //密码：传了才改，必须加密加盐后入库
        boolean passwordChanged = StringUtils.hasText(userUpdateRequest.getUserPassword());
        if(passwordChanged) {
            updateUser.setUserPassword(encodePassword(userUpdateRequest.getUserPassword()));
        }
        //状态：传了才改
        boolean blocked = userUpdateRequest.getStatus() != null && userUpdateRequest.getStatus() == 1;
        if(userUpdateRequest.getStatus() != null) {
            updateUser.setStatus(userUpdateRequest.getStatus());
        }
        //角色：只能改成 user 或 admin，禁止改成超级管理员
        boolean roleChanged = StringUtils.hasText(userUpdateRequest.getUserRole());
        if(roleChanged) {
            UserRoleEnum userRole = UserRoleEnum.of(userUpdateRequest.getUserRole());
            if(userRole == UserRoleEnum.GUEST || userRole == UserRoleEnum.SUPERADMIN) {
                throw new BusinessException(ErrorCode.PARAM_ERROR, "角色不合法，只能是 user 或 admin");
            }
            updateUser.setUserRole(userRole.getCode());
        }
        //入库更新（更新时间由数据库自动维护）
        boolean result = this.updateById(updateUser);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "更新失败，请重试");
        }
        //改密码、封号、改角色后让该用户所有token失效
        if(passwordChanged || blocked || roleChanged) {
            TokenCache.removeByUserId(userUpdateRequest.getId());
        }
        log.info("更新用户完成：targetId={}, passwordChanged={}, blocked={}, roleChanged={}",
                userUpdateRequest.getId(), passwordChanged, blocked, roleChanged);
        //返回数据库中最新的数据（脱敏）
        User user = this.getById(userUpdateRequest.getId());
        if(user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(user, userVO);
        return userVO;
    }

    @Override
    public UserVO editorUser(Long userId, UserEditorRequest userEditorRequest) {
        //校验请求参数
        validateEditorRequest(userId, userEditorRequest);
        log.info("用户编辑资料开始：userId={}, changePassword={}",
                userId, StringUtils.hasText(userEditorRequest.getUserPassword()));
        //查询当前登录用户
        User user = this.getById(userId);
        if(user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        //构建更新对象：只允许改自己的基础资料，角色、状态、账号一律不碰
        User updateUser = new User();
        updateUser.setId(userId);

        if(StringUtils.hasText(userEditorRequest.getUsername())) {
            updateUser.setUsername(userEditorRequest.getUsername());
        }
        if(StringUtils.hasText(userEditorRequest.getUserAvatar())) {
            updateUser.setUserAvatar(userEditorRequest.getUserAvatar());
        }
        if(userEditorRequest.getGender() != null) {
            updateUser.setGender(userEditorRequest.getGender());
        }
        if(StringUtils.hasText(userEditorRequest.getProfile())) {
            updateUser.setProfile(userEditorRequest.getProfile());
        }
        if(StringUtils.hasText(userEditorRequest.getPhone())) {
            updateUser.setPhone(userEditorRequest.getPhone());
        }
        if(StringUtils.hasText(userEditorRequest.getEmail())) {
            updateUser.setEmail(userEditorRequest.getEmail());
        }
        //改密码：必须先校验原密码，改完让该用户所有token失效
        boolean passwordChanged = StringUtils.hasText(userEditorRequest.getUserPassword());
        if(passwordChanged) {
            String encryptOldPassword = encodePassword(userEditorRequest.getOldPassword());
            if(!encryptOldPassword.equals(user.getUserPassword())) {
                throw new BusinessException(ErrorCode.PASSWORD_ERROR);
            }
            updateUser.setUserPassword(encodePassword(userEditorRequest.getUserPassword()));
        }
        //入库更新（更新时间由数据库自动维护）
        boolean result = this.updateById(updateUser);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "更新失败，请重试");
        }
        if(passwordChanged) {
            TokenCache.removeByUserId(userId);
        }
        log.info("用户编辑资料完成：userId={}", userId);
        //返回数据库中最新的数据（脱敏）
        User latest = this.getById(userId);
        if(latest == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(latest, userVO);
        return userVO;
    }

    @Override
    public PageResult<UserVO> listUser(UserQueryRequest userQueryRequest) {
        //校验分页参数
        validateQueryRequest(userQueryRequest);
        log.debug("分页查询用户：page={}, pageSize={}, keyword={}",
                userQueryRequest.getPage(), userQueryRequest.getPageSize(), userQueryRequest.getKeyword());
        //构建查询条件
        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        //关键词：昵称、账号、手机号、邮箱模糊匹配
        String keyword = userQueryRequest.getKeyword();
        if(StringUtils.hasText(keyword)) {
            queryWrapper.and(wrapper -> wrapper
                    .like(User::getUsername, keyword)
                    .or().like(User::getUserAccount, keyword)
                    .or().like(User::getPhone, keyword)
                    .or().like(User::getEmail, keyword));
        }
        queryWrapper.like(StringUtils.hasText(userQueryRequest.getUsername()), User::getUsername, userQueryRequest.getUsername());
        queryWrapper.eq(StringUtils.hasText(userQueryRequest.getUserAccount()), User::getUserAccount, userQueryRequest.getUserAccount());
        queryWrapper.eq(StringUtils.hasText(userQueryRequest.getPhone()), User::getPhone, userQueryRequest.getPhone());
        queryWrapper.eq(StringUtils.hasText(userQueryRequest.getEmail()), User::getEmail, userQueryRequest.getEmail());
        queryWrapper.eq(userQueryRequest.getGender() != null, User::getGender, userQueryRequest.getGender());
        queryWrapper.eq(userQueryRequest.getStatus() != null, User::getStatus, userQueryRequest.getStatus());
        queryWrapper.eq(StringUtils.hasText(userQueryRequest.getUserRole()), User::getUserRole, userQueryRequest.getUserRole());
        //按创建时间倒序
        queryWrapper.orderByDesc(User::getCreateTime);
        //分页查询（依赖 MybatisPlusConfig 里注册的分页插件）
        Page<User> page = new Page<>(userQueryRequest.getPage(), userQueryRequest.getPageSize());
        Page<User> userPage = this.page(page, queryWrapper);
        log.debug("用户查询结果：total={}, records={}", userPage.getTotal(), userPage.getRecords().size());
        //转换成VO返回（脱敏）
        List<UserVO> records = new ArrayList<>();
        for(User user : userPage.getRecords()) {
            UserVO userVO = new UserVO();
            BeanUtils.copyProperties(user, userVO);
            records.add(userVO);
        }
        return new PageResult<>(userPage.getCurrent(), userPage.getSize(), userPage.getTotal(), records);
    }


    /**
     * 校验登录参数
     */
    private void validateLoginRequest(UserLoginRequest request) {
        if (request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if (StringUtils.hasText(request.getUserAccount()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "账号不能为空");
        }
        if (StringUtils.hasText(request.getUserPassword()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "密码不能为空");
        }
    }

    /**
     * 校验注册参数
     */
    private void validateRegisterRequest(UserRegisterRequest request) {
        if (request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if (StringUtils.hasText(request.getUserAccount()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "账号不能为空");
        }
        if (StringUtils.hasText(request.getUserPassword()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "密码不能为空");
        }
        if (StringUtils.hasText(request.getCheckPassword()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "确认密码不能为空");
        }
        // 校验两次密码是否一致
        if (!request.getUserPassword().equals(request.getCheckPassword())) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "两次输入的密码不一致");
        }
        // 长度校验
        if (request.getUserPassword().length() < 8) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "密码长度不能小于8位");
        }
    }

    /**
     * 校验新增参数
     */
    private void validateAddRequest(UserAddRequest request) {
        if (request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if (StringUtils.hasText(request.getUserAccount()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "账号不能为空");
        }
        if (StringUtils.hasText(request.getUserPassword()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "密码不能为空");
        }
        // 长度校验
        if (request.getUserPassword().length() < 8) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "密码长度不能小于8位");
        }
    }

    /**
     * 校验更新参数
     */
    private void validateUpdateRequest(UserUpdateRequest request) {
        if (request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }

        if(request.getId() == null || request.getId() < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "传入id不合法");
        }
        //密码：传了才校验长度
        if(StringUtils.hasText(request.getUserPassword()) && request.getUserPassword().length() < 8) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "密码长度不能小于8位");
        }
        //状态：只允许 0正常 1封号
        if(request.getStatus() != null && request.getStatus() != 0 && request.getStatus() != 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "状态值不合法");
        }
    }


    /**
     * 根据账户查询用户 （为空则没有查询到）
     * @param userAccount 用户账号
     * @return user
     */
    private User getUserByUserAccount(String userAccount) {
        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(User::getUserAccount,userAccount);

        return this.getOne(queryWrapper);
    }


    /**
     * 密码加密加盐
     * @param password 密码加密加盐
     * @return 加密后的密码
     */
    private String encodePassword(String password) {
        return  DigestUtils.md5DigestAsHex((password + SALT).getBytes(StandardCharsets.UTF_8));
    }

    /**
     * 校验用户自己编辑资料的参数
     */
    private void validateEditorRequest(Long userId, UserEditorRequest request) {
        if(userId == null || userId < 1) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        if(request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        //性别：0未知 1男 2女
        if(request.getGender() != null && request.getGender() != UserConstant.GENDER_UNKNOW && request.getGender() != UserConstant.GENDER_MALE && request.getGender() != UserConstant.GENDER_FEMALE) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "性别值不合法");
        }
        //改密码：必须带原密码，新密码要够长
        if(StringUtils.hasText(request.getUserPassword())) {
            if(!StringUtils.hasText(request.getOldPassword())) {
                throw new BusinessException(ErrorCode.PARAM_ERROR, "修改密码必须填写原密码");
            }
            if(request.getUserPassword().length() < 8) {
                throw new BusinessException(ErrorCode.PARAM_ERROR, "密码长度不能小于8位");
            }
        }
    }

    /**
     * 校验用户查询参数
     */
    private void validateQueryRequest(UserQueryRequest request) {
        if(request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if(request.getPage() < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "页码不能小于1");
        }
        if(request.getPageSize() < 1 || request.getPageSize() > 100) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "每页数量必须在1到100之间");
        }
    }
}




