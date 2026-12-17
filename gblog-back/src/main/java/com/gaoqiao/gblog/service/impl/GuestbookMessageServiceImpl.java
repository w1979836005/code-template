package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.mapper.GuestbookMessageMapper;
import com.gaoqiao.gblog.model.domain.GuestbookMessage;
import com.gaoqiao.gblog.service.GuestbookMessageService;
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




