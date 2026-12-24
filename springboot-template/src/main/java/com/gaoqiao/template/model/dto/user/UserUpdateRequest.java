package com.gaoqiao.template.model.dto.user;


import lombok.Data;


@Data
public class UserUpdateRequest {
    /**
     * 主键ID
     */
    private Long id;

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
     * 密码（加密哈希）
     */
    private String userPassword;

    /**
     * 手机号
     */
    private String phone;

    /**
     * 邮箱
     */
    private String email;

    /**
     * 状态：0正常 1封号
     */
    private Integer status;

    /**
     * 角色：user普通用户 admin管理员 superadmin超级管理员
     */
    private String userRole;
}
