package com.gaoqiao.template.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;

/**
 * 请求链路ID过滤器
 * 每个请求生成一个 traceId 放进 MDC，日志通过 %X{traceId} 打印，
 * 这样一次请求在 controller/service 里打的所有日志都能串起来
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class TraceIdFilter extends OncePerRequestFilter {

    /**
     * MDC 里的 key，logback 用 %X{traceId} 取值
     */
    public static final String TRACE_ID = "traceId";

    /**
     * traceId 长度（与常见日志系统的短 id 保持一致）
     */
    private static final int TRACE_ID_LENGTH = 12;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        MDC.put(TRACE_ID, UUID.randomUUID().toString().replace("-", "").substring(0, TRACE_ID_LENGTH));
        try {
            filterChain.doFilter(request, response);
        } finally {
            //线程池复用线程，请求结束必须清掉，否则 traceId 会串到下一个请求
            MDC.remove(TRACE_ID);
        }
    }
}
