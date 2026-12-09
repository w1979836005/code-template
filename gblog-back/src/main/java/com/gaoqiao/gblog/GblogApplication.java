package com.gaoqiao.gblog;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.gaoqiao.gblog.mapper")
public class GblogApplication {

    public static void main(String[] args) {
        SpringApplication.run(GblogApplication.class, args);
    }

}
