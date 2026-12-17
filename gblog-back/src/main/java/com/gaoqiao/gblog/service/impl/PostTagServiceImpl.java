package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.mapper.PostTagMapper;
import com.gaoqiao.gblog.model.domain.PostTag;
import com.gaoqiao.gblog.service.PostTagService;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【post_tag(帖子标签关联表)】的数据库操作Service实现
* @createDate 2026-12-17 16:00:48
*/
@Service
public class PostTagServiceImpl extends ServiceImpl<PostTagMapper, PostTag>
    implements PostTagService{

}




