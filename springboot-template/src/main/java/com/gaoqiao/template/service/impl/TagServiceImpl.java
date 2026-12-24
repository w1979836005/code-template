package com.gaoqiao.template.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.template.mapper.TagMapper;
import com.gaoqiao.template.model.domain.Tag;
import com.gaoqiao.template.service.TagService;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【tag(文章标签表)】的数据库操作Service实现
* @createDate 2026-12-17 16:00:48
*/
@Service
public class TagServiceImpl extends ServiceImpl<TagMapper, Tag>
    implements TagService{

}




