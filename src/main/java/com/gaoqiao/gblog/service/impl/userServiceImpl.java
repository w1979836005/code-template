package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.model.domain.user;
import com.gaoqiao.gblog.service.userService;
import com.gaoqiao.gblog.mapper.userMapper;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【user(用户表)】的数据库操作Service实现
* @createDate 2026-12-09 10:37:59
*/
@Service
public class userServiceImpl extends ServiceImpl<userMapper, user>
    implements userService{

}




