package com.gaoqiao.template.service;

import org.springframework.web.multipart.MultipartFile;

/**
* @author wangm
*/
public interface FileService  {
    /**
     * 上传文件
     * @param type 文件类型  avatar other
     * @param file 文件
     * @return 可访问url
     */
    String uploadFile(String type, MultipartFile file);
}
