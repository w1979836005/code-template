package com.gaoqiao.gblog;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@SpringBootApplication
@MapperScan("com.gaoqiao.gblog.mapper")
public class GblogApplication {

    /**
     * 应用数据目录（日志、上传文件）的基准目录，供 application.yaml 里的 ${gblog.home} 使用
     */
    public static final String HOME_PROPERTY = "gblog.home";

    /**
     * 模块目录名
     */
    private static final String MODULE_DIR = "gblog-back";

    /**
     * POM 文件名，用来判断当前目录是不是模块目录
     */
    private static final String POM_FILE = "pom.xml";

    public static void main(String[] args) {
        //日志、上传文件都是相对路径，必须以模块目录为基准，避免随启动工作目录漂移
        System.setProperty(HOME_PROPERTY, resolveHome().toString());
        SpringApplication.run(GblogApplication.class, args);
    }

    /**
     * 解析应用数据目录：
     * 1. 在 gblog-back 里启动（mvnw spring-boot:run、jar 放在模块目录）就用当前目录
     * 2. 在项目根启动（IDEA 默认工作目录）就用它下面的 gblog-back
     * 3. 其他情况（如独立部署）就用当前工作目录
     * @return 基准目录
     */
    private static Path resolveHome() {
        Path workingDir = Paths.get(System.getProperty("user.dir")).toAbsolutePath().normalize();
        if (Files.exists(workingDir.resolve(POM_FILE))) {
            return workingDir;
        }
        Path moduleDir = workingDir.resolve(MODULE_DIR);
        if (Files.exists(moduleDir.resolve(POM_FILE))) {
            return moduleDir;
        }
        return workingDir;
    }
}
