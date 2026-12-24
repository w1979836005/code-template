package com.gaoqiao.template.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.template.mapper.GuestbookMessageMapper;
import com.gaoqiao.template.model.domain.GuestbookMessage;
import com.gaoqiao.template.service.GuestbookMessageService;
import org.springframework.stereotype.Service;

/**
* @author wangm
* @description 针对表【guestbook_message(留言表)】的数据库操作Service实现
* @createDate 2026-12-17 16:00:48
*/
@Service
public class GuestbookMessageServiceImpl extends ServiceImpl<GuestbookMessageMapper, GuestbookMessage>
    implements GuestbookMessageService{

}




