package com.gaoqiao.gblog.aspect;

import com.gaoqiao.gblog.annotation.AuthCheck;
import com.gaoqiao.gblog.common.ErrorCode;
import com.gaoqiao.gblog.common.UserRoleEnum;
import com.gaoqiao.gblog.exception.BusinessException;
import com.gaoqiao.gblog.model.dto.user.LoginUser;
import com.gaoqiao.gblog.utils.AuthUtil;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;

@Aspect
@Component
@Order(1)   // 必须最先执行，别在事务之后才鉴权
public class AuthAspect {
    @Before("execution(public * com.gaoqiao.gblog.controller..*(..))")
    public void doAuthCheck(JoinPoint joinPoint) {
        Method method = ((MethodSignature) joinPoint.getSignature()).getMethod();

        AuthCheck authCheck = method.getAnnotation(AuthCheck.class);
        if(authCheck == null) {
            authCheck = method.getDeclaringClass().getAnnotation(AuthCheck.class);
        }

        UserRoleEnum required = (authCheck == null) ? UserRoleEnum.USER : authCheck.userRole();
        
        if(required == UserRoleEnum.GUEST) {
            return ;
        }

        LoginUser loginUser = AuthUtil.getLoginUser();

        if(loginUser == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }

        if (!UserRoleEnum.of(loginUser.getUserRole()).satisfy(required)) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);    // 40300 无权限
        }
    }
}
