/*
 * 【AI 功能已临时注释】需要用 langchain4j 时再还原：
 * 1) 取消 application.yaml 里 langchain4j 配置块的注释，并设置环境变量 TOKENHUB_API_KEY；
 * 2) 取消本文件和 Assistant.java 的注释。
 *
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
*/
