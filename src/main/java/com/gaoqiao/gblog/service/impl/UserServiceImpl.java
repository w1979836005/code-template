package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.model.domain.User;
import com.gaoqiao.gblog.service.UserService;
import com.gaoqiao.gblog.mapper.UserMapper;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【user(用户表)】的数据库操作Service实现
* @createDate 2026-12-09 14:23:09
*/
@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User>
    implements UserService{

}




