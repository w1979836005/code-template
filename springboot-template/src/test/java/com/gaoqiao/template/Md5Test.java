package com.gaoqiao.template;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.util.DigestUtils;

import java.nio.charset.StandardCharsets;

@SpringBootTest
public class Md5Test {
    private static final String SALT = "gaoqiao";
    @Test
    public void testSaleMd5() {
        String password = "11111111";
        String md5Hex = DigestUtils.md5DigestAsHex((SALT+password).getBytes(StandardCharsets.UTF_8));
        System.out.println(md5Hex);
    }
}
