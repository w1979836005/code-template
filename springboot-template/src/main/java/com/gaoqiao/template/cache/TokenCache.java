package com.gaoqiao.template.cache;

import com.gaoqiao.template.model.dto.user.LoginUser;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * jwt 本地缓存类
 */
//todo 后续换为redis
@Component
public class TokenCache {
    /**
     * 缓存
     */
    private static Cache<String, LoginUser> CACHE;

    /**
     * 构造方法
     * @param expiration
     */
    public TokenCache(@Value("${jwt.expiration}")long expiration) {
        CACHE = Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofMillis(expiration))
                .maximumSize(10000)
                .build();
    }

    /**
     * 存入缓存
     * @param token  jwt密钥
     * @param loginUser 登录用户
     */
    public static void put(String token, LoginUser loginUser) {
        CACHE.put(token,loginUser);
    }

    /***
     * 取出缓存
     * @param token jwt密钥
     * @return 登录用户
     */
    public static LoginUser get(String token) {
        return CACHE.getIfPresent(token);
    }

    /**
     * 移除缓存
     * @param token jwt密钥
     */
    public static void remove(String token) {
        CACHE.invalidate(token);
    }

    /**
     * 按用户移除缓存（改密码、封号、改角色时踢下线）
     * @param userId 用户id
     */
    public static void removeByUserId(Long userId) {
        if(userId == null) {
            return;
        }
        CACHE.asMap().entrySet().removeIf(entry -> userId.equals(entry.getValue().getUserId()));
    }
}
