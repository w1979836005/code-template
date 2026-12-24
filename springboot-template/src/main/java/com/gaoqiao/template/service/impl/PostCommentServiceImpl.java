package com.gaoqiao.template.service.impl;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.template.model.domain.PostComment;
import com.gaoqiao.template.service.PostCommentService;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【post_comment(帖子评论表)】的数据库操作Service实现
* @createDate 2026-12-17 16:00:48
*/
@Service
public class PostCommentServiceImpl<PostCommentMapper extends BaseMapper<PostComment>> extends ServiceImpl<PostCommentMapper, PostComment>
    implements PostCommentService{

}




