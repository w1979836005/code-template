package com.gaoqiao.gblog.controller;

import com.gaoqiao.gblog.annotation.AuthCheck;
import com.gaoqiao.gblog.common.BaseResponse;
import com.gaoqiao.gblog.common.ResultUtil;
import com.gaoqiao.gblog.common.UserRoleEnum;
import com.gaoqiao.gblog.service.FileService;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * 文件控制器
 */
@RestController
@RequestMapping("/file")
public class FileController {

    @Resource
    private FileService fileService;

    /**
     * 上传文件（登录用户可以上传；头像只允许图片，其他文件走白名单）
     * @param type 文件类型 avatar / other
     * @param file 文件
     * @return 可访问url
     */
    @PostMapping("/upload")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<String> uploadFile(@RequestParam("type") String type, @RequestParam("file") MultipartFile file) {
        String url = fileService.uploadFile(type, file);
        return ResultUtil.success(url);
    }
}
