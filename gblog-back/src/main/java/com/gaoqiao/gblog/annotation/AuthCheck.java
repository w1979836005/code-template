package com.gaoqiao.gblog.annotation;

import com.gaoqiao.gblog.common.UserRoleEnum;

import java.lang.annotation.*;

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface AuthCheck {
    UserRoleEnum userRole () default  UserRoleEnum.USER;
}
