package com.gaoqiao.gblog.service.impl;


import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.model.domain.Post;
import com.gaoqiao.gblog.service.PostService;
import com.gaoqiao.gblog.mapper.PostMapper;
import org.springframework.stereotype.Service;

/**
* @author 19798
* @description 针对表【post(帖子表)】的数据库操作Service实现
* @createDate 2026-12-10 23:54:16
*/
@Service
public class PostServiceImpl extends ServiceImpl<PostMapper, Post>
    implements PostService{

}




