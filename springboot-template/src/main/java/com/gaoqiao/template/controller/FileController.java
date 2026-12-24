package com.gaoqiao.template.controller;

import com.gaoqiao.template.annotation.AuthCheck;
import com.gaoqiao.template.common.BaseResponse;
import com.gaoqiao.template.common.ResultUtil;
import com.gaoqiao.template.common.UserRoleEnum;
import com.gaoqiao.template.model.dto.user.LoginUser;
import com.gaoqiao.template.service.FileService;
import com.gaoqiao.template.service.UserService;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * 文件控制器
 */
@Slf4j
@RestController
@RequestMapping("/file")
public class FileController {

    @Resource
    private FileService fileService;

    @Resource
    private UserService userService;

    /**
     * 上传文件（登录用户可以上传；头像只允许图片，其他文件走白名单）
     * @param type 文件类型 avatar / other
     * @param file 文件
     * @return 可访问url
     */
    @PostMapping("/upload")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<String> uploadFile(@RequestParam("type") String type, @RequestParam("file") MultipartFile file) {
        //调用人从 token 里取（@AuthCheck 已校验登录，这里只是为了记录日志）
        LoginUser loginUser = userService.requireLoginUser();
        //controller 层只记录“谁、传了什么”
        log.info("上传文件请求：userId={}, account={}, username={}, type={}, filename={}, size={}B",
                loginUser.getUserId(), loginUser.getUserAccount(), loginUser.getUsername(), type, file.getOriginalFilename(), file.getSize());
        String url = fileService.uploadFile(type, file);
        log.info("上传文件完成：url={}", url);
        return ResultUtil.success(url);
    }
}
