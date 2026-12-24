package com.gaoqiao.template.utils;

import com.gaoqiao.template.cache.TokenCache;
import com.gaoqiao.template.model.dto.user.LoginUser;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.util.StringUtils;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

public class AuthUtil {
    private static final String HEADER = "Authorization";
    private static final String PREFIX = "Bearer ";
    /** 同一请求内缓存解析结果，避免一个请求里多次查 Caffeine */
    private static final String ATTR = "LOGIN_USER";

    /**
     * 获取当前登录用户
     * @return 当前登录用户
     */
    public static LoginUser getLoginUser() {
        RequestAttributes attributes = RequestContextHolder.getRequestAttributes();
        if (!(attributes instanceof ServletRequestAttributes servletAttributes)) {
            return null;
        }
        String token = getToken(servletAttributes.getRequest());
        return token == null ? null : TokenCache.get(token);
    }

    /**
     * 从请求头获取token
     * @param request 获取token
     * @return token
     */
    public static String getToken(HttpServletRequest request) {
        if (request == null) {
            return null;
        }
        String value = request.getHeader(HEADER);
        if (!StringUtils.hasText(value) || !value.startsWith(PREFIX)) {
            return null;
        }
        return value.substring(PREFIX.length()).trim();
    }
}
