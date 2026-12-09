package com.gaoqiao.gblog;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.gaoqiao.gblog.mapper.UserMapper;
import com.gaoqiao.gblog.model.domain.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

@SpringBootTest
public class MybatisPlusInitTest {
    @Autowired
    private UserMapper userMapper;

    @Test
    public void  testSelect() {
        System.out.println("------------开始测查询用户列表----------------");

        // 查询用户记录数量
        Long count = userMapper.selectCount(null);
        System.out.println("user表总记录数量:" + count);

        // 查询5条数据
        QueryWrapper<User> queryWrapper = new QueryWrapper<>();
        queryWrapper.last("LIMIT 5");

        List<User> userList = userMapper.selectList(queryWrapper);
        // 打印查询结果
        userList.forEach(System.out::println);
    }
}
