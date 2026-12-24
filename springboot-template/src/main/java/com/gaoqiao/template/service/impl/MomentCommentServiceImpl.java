package com.gaoqiao.template.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.template.mapper.MomentCommentMapper;
import com.gaoqiao.template.model.domain.MomentComment;
import com.gaoqiao.template.service.MomentCommentService;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【moment_comment(说说评论表)】的数据库操作Service实现
* @createDate 2026-12-17 16:00:48
*/
@Service
public class MomentCommentServiceImpl extends ServiceImpl<MomentCommentMapper, MomentComment>
    implements MomentCommentService{

}




