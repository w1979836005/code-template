package com.gaoqiao.template.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.template.mapper.MomentMapper;
import com.gaoqiao.template.model.domain.Moment;
import com.gaoqiao.template.service.MomentService;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【moment(说说表)】的数据库操作Service实现
* @createDate 2026-12-17 16:00:48
*/
@Service
public class MomentServiceImpl extends ServiceImpl<MomentMapper, Moment>
    implements MomentService{

}




