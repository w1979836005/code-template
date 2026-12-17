package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.mapper.CategoryMapper;
import com.gaoqiao.gblog.model.domain.Category;
import com.gaoqiao.gblog.service.CategoryService;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【category(分类表)】的数据库操作Service实现
* @createDate 2026-12-17 16:00:48
*/
@Service
public class CategoryServiceImpl extends ServiceImpl<CategoryMapper, Category>
    implements CategoryService{

}




