package com.gaoqiao.template.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

/**
 * Web MVC 配置
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    /**
     * 文件保存根目录（file.static-dir）
     */
    @Value("${file.static-dir}")
    private String staticDir;

    /**
     * 文件访问前缀（file.access-prefix）
     */
    @Value("${file.access-prefix}")
    private String accessPrefix;

    /**
     * 把上传目录映射成静态资源，上传接口返回的URL才能直接访问到文件
     * @param registry 资源处理器注册表
     */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Paths.get(staticDir).toAbsolutePath().normalize().toUri().toString();
        //addResourceLocations 需要以 / 结尾，否则会把文件名当目录拼
        if(!location.endsWith("/")) {
            location = location + "/";
        }
        registry.addResourceHandler(accessPrefix + "/**").addResourceLocations(location);
    }
}
