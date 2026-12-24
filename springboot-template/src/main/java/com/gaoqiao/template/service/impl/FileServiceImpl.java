package com.gaoqiao.template.service.impl;

import com.gaoqiao.template.common.ErrorCode;
import com.gaoqiao.template.constant.FileConstant;
import com.gaoqiao.template.exception.BusinessException;
import com.gaoqiao.template.service.FileService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.util.unit.DataSize;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
* @author wangm
*/
@Slf4j
@Service
public class FileServiceImpl implements FileService {

    /**
     * 文件保存根目录（file.static-dir）
     */
    @Value("${file.static-dir}")
    private String staticDir;

    /**
     * 文件访问前缀（file.access-prefix）
     */
    @Value("${file.access-prefix}")
    private String accessPrefix;

    /**
     * 接口访问前缀（server.servlet.context-path），拼进URL保证前端拿到就能直接访问
     */
    @Value("${server.servlet.context-path:}")
    private String contextPath;

    /**
     * 单文件大小上限，直接复用 multipart 配置，避免两处各写一个数字
     */
    @Value("${spring.servlet.multipart.max-file-size:5MB}")
    private DataSize maxFileSize;

    @Override
    public String uploadFile(String type, MultipartFile file) {
        long startTime = System.currentTimeMillis();
        //校验请求参数
        validFileUploadRequest(type, file);
        //service 层记录每一步在做什么：扩展名 -> 落盘路径 -> 落盘 -> 返回URL
        String extension = resolveExtension(file.getOriginalFilename());
        log.info("文件上传开始：type={}, filename={}, size={}B, extension={}", type, file.getOriginalFilename(), file.getSize(), extension);
        //落盘：type/yyyyMMdd/uuid.ext
        String relativePath = buildRelativePath(type, extension);
        Path target = resolveStorageRoot().resolve(relativePath);
        log.debug("落盘目标路径：{}", target);
        try {
            Files.createDirectories(target.getParent());
            file.transferTo(target);
        } catch (IOException | IllegalStateException e) {
            log.error("文件落盘失败：type={}, target={}", type, target, e);
            throw new BusinessException(ErrorCode.FILE_UPLOAD_ERROR);
        }
        //返回可访问URL
        String url = contextPath + accessPrefix + "/" + relativePath;
        log.info("文件落盘完成：relativePath={}, url={}, cost={}ms", relativePath, url, System.currentTimeMillis() - startTime);
        return url;
    }

    /**
     * 校验请求参数
     * @param type 文件类型
     * @param file 文件
     */
    private void validFileUploadRequest(String type, MultipartFile file) {
        //非空校验
        if(!StringUtils.hasText(type) || file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.PARAM_ERROR);
        }

        //文件类型校验
        if(!type.equals(FileConstant.FILE_TYPE_AVATAR) && !type.equals( FileConstant.FILE_TYPE_OTHER) ) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,"文件请求类型错误");
        }

        //文件大小校验
        if(file.getSize() > maxFileSize.toBytes()) {
            throw new BusinessException(ErrorCode.FILE_SIZE_EXCEEDED, "文件大小不能超过" + maxFileSize.toMegabytes() + "MB");
        }

        //文件扩展名类型校验  -other  -avatar：限制为图片
        Set<String> allowedExtensions = FileConstant.FILE_TYPE_AVATAR.equals(type)
                ? FileConstant.IMAGE_EXTENSIONS
                : FileConstant.OTHER_EXTENSIONS;
        if(!allowedExtensions.contains(resolveExtension(file.getOriginalFilename()))) {
            throw new BusinessException(ErrorCode.FILE_TYPE_NOT_ALLOWED, "文件类型不支持，仅支持：" + String.join("/", allowedExtensions));
        }
    }

    /**
     * 取文件扩展名（统一小写且不带点，兼容 PHOTO.JPG 这种大写后缀）
     * @param originalFilename 原始文件名
     * @return 扩展名
     */
    private String resolveExtension(String originalFilename) {
        //只取文件名部分，防止 originalFilename 里带路径
        String filename = StringUtils.getFilename(originalFilename);
        if(!StringUtils.hasText(filename)) {
            throw new BusinessException(ErrorCode.FILE_TYPE_NOT_ALLOWED, "文件名为空，无法识别文件类型");
        }
        int dotIndex = filename.lastIndexOf('.');
        if(dotIndex < 0 || dotIndex == filename.length() - 1) {
            throw new BusinessException(ErrorCode.FILE_TYPE_NOT_ALLOWED, "文件缺少扩展名");
        }
        return filename.substring(dotIndex + 1).toLowerCase(Locale.ROOT);
    }

    /**
     * 构建相对路径：type/yyyyMMdd/uuid.ext（文件名随机，避免同名覆盖和路径穿越）
     * @param type 文件类型
     * @param extension 扩展名
     * @return 相对路径
     */
    private String buildRelativePath(String type, String extension) {
        String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern(FileConstant.DATE_DIR_PATTERN));
        String filename = UUID.randomUUID().toString().replace("-", "") + "." + extension;
        return type + "/" + datePath + "/" + filename;
    }

    /**
     * 文件保存根目录的绝对路径
     * @return 存放目录
     */
    private Path resolveStorageRoot() {
        return Paths.get(staticDir).toAbsolutePath().normalize();
    }
}
