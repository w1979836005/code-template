package com.gaoqiao.template;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.gaoqiao.template.mapper.PostMapper;
import com.gaoqiao.template.mapper.UserMapper;
import com.gaoqiao.template.model.domain.Post;
import com.gaoqiao.template.model.domain.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

@SpringBootTest
public class MybatisPlusInitTest {
    @Autowired
    private UserMapper userMapper;

    @Autowired
    private PostMapper postMapper;

    @Test
    public void  testUserSelect() {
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


    @Test
    public void  testPostSelect() {
        System.out.println("------------开始测查询文章列表----------------");

        // 查询用户记录数量
        Long count = postMapper.selectCount(null);
        System.out.println("post表总记录数量:" + count);

        // 查询5条数据
        QueryWrapper<Post> queryWrapper = new QueryWrapper<>();
        queryWrapper.last("LIMIT 5");

        List<Post> postList = postMapper.selectList(queryWrapper);
        // 打印查询结果
        postList.forEach(System.out::println);
    }
}
