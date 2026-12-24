package com.gaoqiao.template.common;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum UserRoleEnum {
    //未登录
    GUEST(0,"guest"),
    //用户
    USER(1,"user"),
    //管理员
    ADMIN(2,"admin"),
    //超级管理员
    SUPERADMIN(3,"superadmin");

    /***
     * 根据数据库中的userRole返回对应枚举
     * @param code
     * @return
     */
    public static UserRoleEnum of(String code){
        if(code == null) {
            return GUEST;
        }

        for(UserRoleEnum r: values()) {
            if(r.code.equalsIgnoreCase(code.trim())) {
                return r;
            }
        }
        return GUEST;
    }

    /**
     * 角色等级
     */
    private final int level;
    /**
     * 角色码
     */
    private final String code;

    /**
     * 判断当前角色是否达到需要的等级
     * @param required 预期角色
     * @return 是否
     */
    public boolean satisfy(UserRoleEnum required) {
        return this.level >= required.level;
    }
}
