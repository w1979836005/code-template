package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.cache.TokenCache;
import com.gaoqiao.gblog.common.ErrorCode;
import com.gaoqiao.gblog.common.UserRoleEnum;
import com.gaoqiao.gblog.exception.BusinessException;
import com.gaoqiao.gblog.model.domain.User;
import com.gaoqiao.gblog.model.dto.user.LoginUser;
import com.gaoqiao.gblog.model.dto.user.UserAddRequest;
import com.gaoqiao.gblog.model.dto.user.UserLoginRequest;
import com.gaoqiao.gblog.model.dto.user.UserRegisterRequest;
import com.gaoqiao.gblog.model.vo.user.UserLoginVO;
import com.gaoqiao.gblog.model.vo.user.UserVO;
import com.gaoqiao.gblog.service.UserService;
import com.gaoqiao.gblog.mapper.UserMapper;
import com.gaoqiao.gblog.utils.JwtUtil;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;

/**
* @author wangm
* @description 针对表【user(用户表)】的数据库操作Service实现
* @createDate 2026-12-09 14:23:09
*/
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
        //登录成功生成token存入内存（默认48小时过期），返回响应体
        String token = JwtUtil.generateToken(user.getId(), user.getUserAccount(),user.getUserRole());
        //存入cache
        TokenCache.put(token, new LoginUser(user.getId(),user.getUserAccount(),user.getUserRole()));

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
        validateRegisterRequest(userRegisterRequest);
        //查库确认是否用户已注册（查询账号）
        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(User::getUserAccount, userRegisterRequest.getUserAccount());
        long count = this.count(queryWrapper);

        if(count > 0) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该账号已被注册");
        }
        //新增用户在库并且返回数据
        User user = new User();
        //设置账号
        user.setUserAccount(userRegisterRequest.getUserAccount());
        //设置密码
        String encryptPassword = encodePassword(userRegisterRequest.getUserPassword());
        user.setUserPassword(encryptPassword);
        //入库
        this.save(user);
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
    }

    @Override
    public UserVO getCurrentUser(Long userId) {
        if (userId == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        User user = this.getById(userId);
        if (user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_EXIST);
        }
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(user, userVO);
        return userVO;
    }

    @Override
    public UserVO addUser(UserAddRequest userAddRequest) {
        //校验请求参数
        validateAddRequest(userAddRequest);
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
        //不可设置为超级管理员
        String userRole = userAddRequest.getUserRole();
        if(userRole.equals(UserRoleEnum.SUPERADMIN.getCode())) {
            throw new BusinessException(ErrorCode.ERROR, "不可设置为超级管理员");
        }
        user.setUserRole(userRole);

        //入库
        this.save(user);

        //构建返回对象
        UserVO userVO = new UserVO();
        BeanUtils.copyProperties(user, userVO);
        return userVO;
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
}




