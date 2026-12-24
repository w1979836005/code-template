package com.gaoqiao.template.model.dto.user;

import lombok.Data;

@Data
public class UserLoginRequest {
    /**
     * 登录账号
     */
    private String userAccount;

    /**
     * 密码
     */
    private String userPassword;
}
