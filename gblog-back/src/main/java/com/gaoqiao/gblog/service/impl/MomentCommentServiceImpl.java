package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.mapper.MomentCommentMapper;
import com.gaoqiao.gblog.model.domain.MomentComment;
import com.gaoqiao.gblog.service.MomentCommentService;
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




