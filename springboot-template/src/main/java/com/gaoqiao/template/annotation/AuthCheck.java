package com.gaoqiao.template.annotation;

import com.gaoqiao.template.common.UserRoleEnum;

import java.lang.annotation.*;

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface AuthCheck {
    UserRoleEnum userRole () default  UserRoleEnum.USER;
}
