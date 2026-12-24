package com.gaoqiao.template.model.dto.user;

import lombok.Data;

/**
 * 用户自己编辑资料请求体
 * 只允许修改自己的基础资料，角色、状态、账号一律不能通过这个接口修改
 */
@Data
public class UserEditorRequest {

    /**
     * 展示用户名/昵称
     */
    private String username;

    /**
     * 用户头像URL
     */
    private String userAvatar;

    /**
     * 性别：0未知 1男 2女
     */
    private Integer gender;

    /**
     * 个人简介
     */
    private String profile;

    /**
     * 手机号
     */
    private String phone;

    /**
     * 邮箱
     */
    private String email;

    /**
     * 新密码（不修改密码就不要传）
     */
    private String userPassword;

    /**
     * 原密码（修改密码时必传，用于校验身份）
     */
    private String oldPassword;
}