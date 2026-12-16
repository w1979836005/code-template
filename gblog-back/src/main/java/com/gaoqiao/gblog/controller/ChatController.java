package com.gaoqiao.gblog.controller;

import com.gaoqiao.gblog.ai.service.Assistant;
import com.gaoqiao.gblog.common.BaseResponse;
import com.gaoqiao.gblog.common.ResultUtil;
import dev.langchain4j.model.chat.ChatModel;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ChatController {
    @Resource
    private ChatModel chatModel;

    @Resource
    private Assistant assistant;

    @PostMapping("/chat")
    public BaseResponse<String>  modelChat(@RequestParam(value = "message") String message) {
        return ResultUtil.success(chatModel.chat(message));
    }


    @PostMapping("/chat/assistant")
    public BaseResponse<String>  assistantChat(@RequestParam(value = "message") String message) {
        return ResultUtil.success(assistant.chat(message));
    }
}
