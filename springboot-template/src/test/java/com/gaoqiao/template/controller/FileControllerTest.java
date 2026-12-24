package com.gaoqiao.template.controller;

import com.gaoqiao.template.cache.TokenCache;
import com.gaoqiao.template.common.ErrorCode;
import com.gaoqiao.template.common.UserRoleEnum;
import com.gaoqiao.template.constant.FileConstant;
import com.gaoqiao.template.model.dto.user.LoginUser;
import com.jayway.jsonpath.JsonPath;
import jakarta.annotation.Resource;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.springframework.util.unit.DataSize;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 文件上传接口测试
 * 上传目录改到 target 下，避免污染真实 uploads 目录
 */
@SpringBootTest(properties = "file.static-dir=target/test-uploads")
@AutoConfigureMockMvc
@DisplayName("文件上传接口")
class FileControllerTest {

    /**
     * 上传接口路径（相对 context-path）
     */
    private static final String UPLOAD_PATH = "/file/upload";

    /**
     * 测试用登录token
     */
    private static final String TOKEN = "file-controller-test-token";

    private static final String AUTHORIZATION_HEADER = "Authorization";

    private static final String BEARER_PREFIX = "Bearer ";

    /**
     * multipart 里文件字段名，必须和接口参数名一致
     */
    private static final String FILE_FIELD = "file";

    /**
     * multipart 里类型字段名
     */
    private static final String TYPE_FIELD = "type";

    @Resource
    private MockMvc mockMvc;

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
     * 接口访问前缀（server.servlet.context-path），返回的URL要能直接访问到
     */
    @Value("${server.servlet.context-path:}")
    private String contextPath;

    /**
     * 单个文件大小上限（spring.servlet.multipart.max-file-size）
     */
    @Value("${spring.servlet.multipart.max-file-size}")
    private DataSize maxFileSize;

    @BeforeEach
    void setUp() {
        //直接放一个登录用户到本地缓存，模拟已登录
        TokenCache.put(TOKEN, new LoginUser(1L, "tester", UserRoleEnum.USER.getCode(), "测试用户"));
    }

    @AfterEach
    void tearDown() throws IOException {
        TokenCache.remove(TOKEN);
        //清掉本次落盘的文件，保证用例可以重复执行
        Path root = Paths.get(staticDir);
        if (!Files.exists(root)) {
            return;
        }
        try (Stream<Path> paths = Files.walk(root)) {
            paths.sorted(Comparator.reverseOrder()).forEach(path -> {
                try {
                    Files.deleteIfExists(path);
                } catch (IOException ignored) {
                    //测试目录清理失败不影响断言结果
                }
            });
        }
    }

    @Test
    @DisplayName("上传头像：落盘成功并返回可访问URL")
    void uploadAvatarSuccess() throws Exception {
        byte[] content = "png-avatar-content".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "avatar.png", MediaType.IMAGE_PNG_VALUE, content);

        String url = uploadSuccess(FileConstant.FILE_TYPE_AVATAR, file);

        assertThat(url).startsWith(contextPath + accessPrefix + "/" + FileConstant.FILE_TYPE_AVATAR + "/");
        Path saved = savedFileUnderDateDir(url, FileConstant.FILE_TYPE_AVATAR);
        assertThat(Files.readAllBytes(saved)).isEqualTo(content);
    }

    @Test
    @DisplayName("上传其他文件：txt 允许上传")
    void uploadOtherSuccess() throws Exception {
        byte[] content = "笔记内容".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "笔记.txt", MediaType.TEXT_PLAIN_VALUE, content);

        String url = uploadSuccess(FileConstant.FILE_TYPE_OTHER, file);

        assertThat(url).startsWith(contextPath + accessPrefix + "/" + FileConstant.FILE_TYPE_OTHER + "/");
        Path saved = savedFileUnderDateDir(url, FileConstant.FILE_TYPE_OTHER);
        assertThat(Files.readAllBytes(saved)).isEqualTo(content);
    }

    @Test
    @DisplayName("上传头像：扩展名大写也要能识别")
    void uploadUppercaseExtensionSuccess() throws Exception {
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "PHOTO.JPG", MediaType.IMAGE_JPEG_VALUE, new byte[]{1, 2, 3});

        String url = uploadSuccess(FileConstant.FILE_TYPE_AVATAR, file);

        assertThat(savedFile(url)).exists();
        //落盘后统一小写扩展名
        assertThat(url).endsWith(".jpg");
    }

    @Test
    @DisplayName("未登录：返回未登录错误码")
    void uploadWithoutLoginReturnsNotLogin() throws Exception {
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "avatar.png", MediaType.IMAGE_PNG_VALUE, new byte[]{1});

        uploadError(ErrorCode.NOT_LOGIN, FileConstant.FILE_TYPE_AVATAR, file, null);
    }

    @Test
    @DisplayName("空文件：参数校验失败")
    void uploadEmptyFileReturnsParamError() throws Exception {
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "avatar.png", MediaType.IMAGE_PNG_VALUE, new byte[0]);

        uploadError(ErrorCode.PARAM_ERROR, FileConstant.FILE_TYPE_AVATAR, file, TOKEN);
    }

    @Test
    @DisplayName("类型为空：参数校验失败")
    void uploadBlankTypeReturnsParamError() throws Exception {
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "avatar.png", MediaType.IMAGE_PNG_VALUE, new byte[]{1});

        uploadError(ErrorCode.PARAM_ERROR, "", file, TOKEN);
    }

    @Test
    @DisplayName("类型非法：参数校验失败")
    void uploadIllegalTypeReturnsParamError() throws Exception {
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "avatar.png", MediaType.IMAGE_PNG_VALUE, new byte[]{1});

        uploadError(ErrorCode.PARAM_ERROR, "video", file, TOKEN);
    }

    @Test
    @DisplayName("头像传非图片：文件类型不支持")
    void uploadAvatarWithTextFileReturnsTypeNotAllowed() throws Exception {
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "avatar.txt", MediaType.TEXT_PLAIN_VALUE, new byte[]{1});

        uploadError(ErrorCode.FILE_TYPE_NOT_ALLOWED, FileConstant.FILE_TYPE_AVATAR, file, TOKEN);
    }

    @Test
    @DisplayName("其他文件传非法扩展名：文件类型不支持")
    void uploadOtherWithIllegalExtensionReturnsTypeNotAllowed() throws Exception {
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "virus.exe", MediaType.APPLICATION_OCTET_STREAM_VALUE, new byte[]{1});

        uploadError(ErrorCode.FILE_TYPE_NOT_ALLOWED, FileConstant.FILE_TYPE_OTHER, file, TOKEN);
    }

    @Test
    @DisplayName("超过大小上限：文件大小超出限制")
    void uploadOversizeFileReturnsSizeExceeded() throws Exception {
        byte[] content = new byte[(int) maxFileSize.toBytes() + 1];
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "big.txt", MediaType.TEXT_PLAIN_VALUE, content);

        uploadError(ErrorCode.FILE_SIZE_EXCEEDED, FileConstant.FILE_TYPE_OTHER, file, TOKEN);
    }

    @Test
    @DisplayName("返回的URL可以通过访问前缀直接取到文件")
    void uploadedFileAccessibleThroughAccessPrefix() throws Exception {
        byte[] content = "accessible".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(FILE_FIELD, "avatar.gif", MediaType.IMAGE_GIF_VALUE, content);

        String url = uploadSuccess(FileConstant.FILE_TYPE_AVATAR, file);

        //业务URL带 context-path，MockMvc 里要按 servlet 内路径访问
        byte[] actual = mockMvc.perform(get(url.substring(contextPath.length())))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();
        assertThat(actual).isEqualTo(content);
    }

    /**
     * 调用上传接口，断言成功并返回可访问URL
     * @param type 文件类型
     * @param file 文件
     * @return 可访问URL
     */
    private String uploadSuccess(String type, MockMultipartFile file) throws Exception {
        String body = mockMvc.perform(buildRequest(type, file, TOKEN))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(ErrorCode.SUCCESS.getCode()))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        String url = JsonPath.read(body, "$.data");
        assertThat(url).isNotBlank();
        return url;
    }

    /**
     * 调用上传接口，断言返回指定业务错误码
     * @param expected 预期错误码
     * @param type 文件类型
     * @param file 文件
     * @param token 登录token，null 表示不带登录态
     */
    private void uploadError(ErrorCode expected, String type, MockMultipartFile file, String token) throws Exception {
        mockMvc.perform(buildRequest(type, file, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(expected.getCode()));
    }

    /**
     * 构建上传请求
     * @param type 文件类型
     * @param file 文件
     * @param token 登录token，null 表示不带登录态
     * @return 请求构建器
     */
    private MockMultipartHttpServletRequestBuilder buildRequest(String type, MockMultipartFile file, String token) {
        MockMultipartHttpServletRequestBuilder builder = multipart(UPLOAD_PATH).file(file);
        if (type != null) {
            builder.param(TYPE_FIELD, type);
        }
        if (token != null) {
            builder.header(AUTHORIZATION_HEADER, BEARER_PREFIX + token);
        }
        return builder;
    }

    /**
     * 由返回的URL定位磁盘上的文件
     * @param url 可访问URL
     * @return 磁盘路径
     */
    private Path savedFile(String url) {
        String prefix = contextPath + accessPrefix + "/";
        assertThat(url).startsWith(prefix);
        return Paths.get(staticDir).resolve(url.substring(prefix.length()));
    }

    /**
     * 断言落盘结构为 static-dir/type/yyyyMMdd/文件名
     * @param url 可访问URL
     * @param type 文件类型
     * @return 磁盘路径
     */
    private Path savedFileUnderDateDir(String url, String type) {
        Path saved = savedFile(url);
        assertThat(saved).exists();
        //日期目录只有一层，格式取自 FileConstant.DATE_DIR_PATTERN
        String dateDir = LocalDate.now().format(DateTimeFormatter.ofPattern(FileConstant.DATE_DIR_PATTERN));
        assertThat(saved.getParent().getFileName().toString()).isEqualTo(dateDir);
        //类型目录在日期目录的上一层
        assertThat(saved.getParent().getParent().getFileName().toString()).isEqualTo(type);
        return saved;
    }
}
