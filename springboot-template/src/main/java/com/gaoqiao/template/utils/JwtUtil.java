package com.gaoqiao.template.utils;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * jwt工具类
 */
@Component
public class JwtUtil {

    private static SecretKey KEY;

    private static long EXPIRATION;

    public JwtUtil(  @Value("${jwt.secret}") String secret,
                     @Value("${jwt.expiration}") long expiration) {
        KEY = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        EXPIRATION = expiration;
    }

    /**
     * 生成token
     * @param userId
     * @param userAccount
     * @param userRole
     * @return
     */
    public static String generateToken(Long userId, String userAccount, String userRole) {
        Date now = new Date();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("userAccount",userAccount)
                .claim("userRole", userRole)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + EXPIRATION) )
                .signWith(KEY)
                .compact();
    }
}
