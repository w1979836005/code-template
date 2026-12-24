package com.gaoqiao.template.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.template.common.DeleteRequest;
import com.gaoqiao.template.common.ErrorCode;
import com.gaoqiao.template.common.PageResult;
import com.gaoqiao.template.constant.PostConstant;
import com.gaoqiao.template.exception.BusinessException;
import com.gaoqiao.template.model.domain.Post;
import com.gaoqiao.template.model.dto.post.*;
import com.gaoqiao.template.model.dto.user.LoginUser;
import com.gaoqiao.template.model.vo.post.PostDetailVO;
import com.gaoqiao.template.model.vo.post.PostVO;
import com.gaoqiao.template.service.PostService;
import com.gaoqiao.template.service.UserService;
import com.gaoqiao.template.mapper.PostMapper;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

/**
* @author 19798
* @description 针对表【post(帖子表)】的数据库操作Service实现
* @createDate 2026-12-10 23:54:16
*/
@Slf4j
@Service
public class PostServiceImpl extends ServiceImpl<PostMapper, Post>
    implements PostService{
    /**
     * 用户服务：登录用户、管理员判定这类用户域逻辑统一走 UserService
     */
    @Resource
    private UserService userService;

    /**
     * 审核开关：打开时提交审核进入待审核；关闭时提交即发布（配置项 app.post.audit-enabled）
     */
    @Value("${app.post.audit-enabled:true}")
    private boolean auditEnabled;

    @Override
    public PostDetailVO addPost(PostAddRequest postAddRequest) {
        //校验请求参数
        validateAddRequest(postAddRequest);
        //发布人从token里取，不信任前端传参
        LoginUser loginUser = userService.requireLoginUser();
        log.info("新增帖子开始：userId={}, title={}, submitAudit={}",
                loginUser.getUserId(), postAddRequest.getTitle(), postAddRequest.getSubmitAudit());
        //构建入库post
        Post post = new Post();
        post.setUserId(loginUser.getUserId());
        post.setTitle(postAddRequest.getTitle().trim());
        post.setContent(postAddRequest.getContent());
        post.setSummary(postAddRequest.getSummary());
        post.setCoverImage(postAddRequest.getCoverImage());
        //评论开关：不传默认允许；可见性：不传默认公开
        post.setAllowComment(postAddRequest.getAllowComment() == null
                ? PostConstant.ALLOW_COMMENT_YES : postAddRequest.getAllowComment());
        post.setVisibility(postAddRequest.getVisibility() == null
                ? PostConstant.VISIBILITY_PUBLIC : postAddRequest.getVisibility());
        //不传默认保存草稿；传true表示提交审核
        if(Boolean.TRUE.equals(postAddRequest.getSubmitAudit())) {
            applySubmitAudit(post);
        } else {
            applySaveDraft(post);
        }
        //入库（创建时间、更新时间、浏览量由数据库维护）
        boolean result = this.save(post);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "发布失败，请重试");
        }
        //返回数据库中最新的数据
        log.info("帖子已入库：postId={}, status={}, auditStatus={}", post.getId(), post.getStatus(), post.getAuditStatus());
        return toDetailVO(getPostById(post.getId()));
    }

    @Override
    public void deletePost(DeleteRequest deleteRequest) {
        if(deleteRequest == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数为空");
        }
        Long id = deleteRequest.getId();
        if(id == null || id < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数错误");
        }
        //查询目标帖子，并校验当前操作者能不能删它
        Post target = getPostById(id);
        LoginUser operator = userService.requireLoginUser();
        boolean isAdmin = userService.isAdmin(operator);
        log.info("删除帖子：postId={}, operatorId={}, isAdmin={}", id, operator.getUserId(), isAdmin);
        //作者本人可以删自己的，管理员可以删任何人的
        if(!isAdmin && !operator.getUserId().equals(target.getUserId())) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);
        }
        //逻辑删除
        boolean result = this.removeById(id);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "删除失败");
        }
        log.info("帖子已逻辑删除：postId={}", id);
    }

    @Override
    public PostDetailVO updatePost(PostUpdateRequest postUpdateRequest) {
        //校验请求参数
        validateUpdateRequest(postUpdateRequest);
        //查询数据库是否有该帖子
        Post exist = getPostById(postUpdateRequest.getId());
        log.debug("修改帖子：postId={}, currentTitle={}", postUpdateRequest.getId(), exist.getTitle());
        //构建更新对象：只设置前端传递的字段，未传的字段不会被拼进SQL（MyBatis-Plus 默认忽略 null 字段）
        Post updatePost = new Post();
        updatePost.setId(exist.getId());

        if(StringUtils.hasText(postUpdateRequest.getTitle())) {
            updatePost.setTitle(postUpdateRequest.getTitle().trim());
        }
        if(StringUtils.hasText(postUpdateRequest.getContent())) {
            updatePost.setContent(postUpdateRequest.getContent());
        }
        if(StringUtils.hasText(postUpdateRequest.getSummary())) {
            updatePost.setSummary(postUpdateRequest.getSummary());
        }
        if(StringUtils.hasText(postUpdateRequest.getCoverImage())) {
            updatePost.setCoverImage(postUpdateRequest.getCoverImage());
        }
        if(postUpdateRequest.getAllowComment() != null) {
            updatePost.setAllowComment(postUpdateRequest.getAllowComment());
        }
        if(postUpdateRequest.getVisibility() != null) {
            updatePost.setVisibility(postUpdateRequest.getVisibility());
        }
        //状态流转不在这里改：提交审核、审核、下线走各自的接口
        //入库更新（更新时间由数据库自动维护）
        boolean result = this.updateById(updatePost);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "更新失败，请重试");
        }
        log.info("帖子修改完成：postId={}", exist.getId());
        //返回数据库中最新的数据
        return toDetailVO(getPostById(exist.getId()));
    }

    @Override
    public PostDetailVO editorPost(Long userId, PostEditorRequest postEditorRequest) {
        //校验请求参数
        validateEditorRequest(userId, postEditorRequest);
        log.info("编辑帖子开始：userId={}, postId={}, submitAudit={}",
                userId, postEditorRequest.getId(), postEditorRequest.getSubmitAudit());
        //查询要编辑的帖子
        Post exist = getPostById(postEditorRequest.getId());
        //只能改自己的帖子，别人的帖子只能由管理员改
        if(!userId.equals(exist.getUserId())) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);
        }
        //构建更新对象：作者归属不能改
        Post updatePost = new Post();
        updatePost.setId(exist.getId());

        if(StringUtils.hasText(postEditorRequest.getTitle())) {
            updatePost.setTitle(postEditorRequest.getTitle().trim());
        }
        if(StringUtils.hasText(postEditorRequest.getContent())) {
            updatePost.setContent(postEditorRequest.getContent());
        }
        if(StringUtils.hasText(postEditorRequest.getSummary())) {
            updatePost.setSummary(postEditorRequest.getSummary());
        }
        if(StringUtils.hasText(postEditorRequest.getCoverImage())) {
            updatePost.setCoverImage(postEditorRequest.getCoverImage());
        }
        if(postEditorRequest.getAllowComment() != null) {
            updatePost.setAllowComment(postEditorRequest.getAllowComment());
        }
        if(postEditorRequest.getVisibility() != null) {
            updatePost.setVisibility(postEditorRequest.getVisibility());
        }
        //状态：不传只改内容不动状态；true提交审核（开关关闭时直接发布）；false退回草稿
        if(postEditorRequest.getSubmitAudit() != null) {
            if(Boolean.TRUE.equals(postEditorRequest.getSubmitAudit())) {
                checkCanSubmitAudit(exist);
                applySubmitAudit(updatePost);
            } else {
                applySaveDraft(updatePost);
            }
        }
        //入库更新（更新时间由数据库自动维护）
        boolean result = this.updateById(updatePost);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "更新失败，请重试");
        }
        log.info("帖子编辑完成：postId={}", updatePost.getId());
        //返回数据库中最新的数据
        return toDetailVO(getPostById(exist.getId()));
    }

    @Override
    public PostDetailVO submitAudit(Long id) {
        if(id == null || id < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "传入id不合法");
        }
        Post exist = getPostById(id);
        log.info("提交审核：postId={}", id);
        //只有作者本人能提交自己的帖子
        LoginUser loginUser = userService.requireLoginUser();
        if(!loginUser.getUserId().equals(exist.getUserId())) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);
        }
        checkCanSubmitAudit(exist);
        Post updatePost = new Post();
        updatePost.setId(exist.getId());
        applySubmitAudit(updatePost);
        boolean result = this.updateById(updatePost);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "提交审核失败，请重试");
        }
        log.info("提交审核完成：postId={}", id);
        return toDetailVO(getPostById(id));
    }

    @Override
    public PostDetailVO auditPost(PostAuditRequest postAuditRequest) {
        //校验请求参数
        validateAuditRequest(postAuditRequest);
        log.info("审核开始：postId={}, approved={}", postAuditRequest.getId(), postAuditRequest.getApproved());
        //只审核待审核的帖子，避免重复审核覆盖结果
        Post exist = getPostById(postAuditRequest.getId());
        if(exist.getAuditStatus() == null
                || exist.getAuditStatus() != PostConstant.AUDIT_STATUS_PENDING) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该帖子不在待审核状态");
        }
        //审核人从token里取
        LoginUser auditor = userService.requireLoginUser();
        Date now = new Date();
        Post updatePost = new Post();
        updatePost.setId(exist.getId());
        updatePost.setAuditUserId(auditor.getUserId());
        updatePost.setAuditTime(now);
        if(StringUtils.hasText(postAuditRequest.getRemark())) {
            updatePost.setAuditRemark(postAuditRequest.getRemark().trim());
        }
        if(Boolean.TRUE.equals(postAuditRequest.getApproved())) {
            //审核通过：帖子发布
            updatePost.setStatus(PostConstant.STATUS_PUBLISHED);
            updatePost.setAuditStatus(PostConstant.AUDIT_STATUS_PASSED);
            updatePost.setPublishedAt(now);
        } else {
            //审核拒绝：退回草稿，拒绝原因必填
            updatePost.setStatus(PostConstant.STATUS_DRAFT);
            updatePost.setAuditStatus(PostConstant.AUDIT_STATUS_REJECTED);
            updatePost.setAuditRemark(postAuditRequest.getRemark().trim());
        }
        boolean result = this.updateById(updatePost);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "审核失败，请重试");
        }
        log.info("审核完成：postId={}, approved={}, auditorId={}",
                postAuditRequest.getId(), postAuditRequest.getApproved(), auditor.getUserId());
        return toDetailVO(getPostById(exist.getId()));
    }

    @Override
    public PostDetailVO offlinePost(Long id) {
        if(id == null || id < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "传入id不合法");
        }
        Post exist = getPostById(id);
        log.info("下线帖子：postId={}, currentStatus={}", id, exist.getStatus());
        if(exist.getStatus() != null && exist.getStatus() == PostConstant.STATUS_OFFLINE) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该帖子已经是下线状态");
        }
        Post updatePost = new Post();
        updatePost.setId(exist.getId());
        //下线只改内容状态，审核状态保持不变
        updatePost.setStatus(PostConstant.STATUS_OFFLINE);
        boolean result = this.updateById(updatePost);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "下线失败，请重试");
        }
        log.info("帖子已下线：postId={}", id);
        return toDetailVO(getPostById(id));
    }

    @Override
    public PageResult<PostVO> listPost(PostQueryRequest postQueryRequest) {
        //校验分页参数
        validateQueryRequest(postQueryRequest);
        log.debug("分页查询帖子：page={}, pageSize={}, keyword={}",
                postQueryRequest.getPage(), postQueryRequest.getPageSize(), postQueryRequest.getKeyword());
        //构建查询条件
        LambdaQueryWrapper<Post> queryWrapper = new LambdaQueryWrapper<>();
        //列表不查正文（mediumtext 字段，只有详情才需要）
        queryWrapper.select(Post::getId, Post::getUserId, Post::getTitle, Post::getStatus, Post::getAuditStatus,
                Post::getSummary, Post::getCoverImage, Post::getPublishedAt, Post::getViewCount,
                Post::getAllowComment, Post::getVisibility, Post::getCreateTime, Post::getUpdateTime);
        //关键词：标题模糊匹配
        queryWrapper.like(StringUtils.hasText(postQueryRequest.getKeyword()), Post::getTitle, postQueryRequest.getKeyword());
        queryWrapper.eq(postQueryRequest.getUserId() != null, Post::getUserId, postQueryRequest.getUserId());
        queryWrapper.eq(postQueryRequest.getAllowComment() != null, Post::getAllowComment, postQueryRequest.getAllowComment());
        //管理员可以按内容状态、审核状态、可见性查所有帖子；普通用户和游客只能看前台可见的帖子
        if(userService.isAdmin()) {
            queryWrapper.eq(postQueryRequest.getStatus() != null, Post::getStatus, postQueryRequest.getStatus());
            queryWrapper.eq(postQueryRequest.getAuditStatus() != null, Post::getAuditStatus, postQueryRequest.getAuditStatus());
            queryWrapper.eq(postQueryRequest.getVisibility() != null, Post::getVisibility, postQueryRequest.getVisibility());
        } else {
            //前台可见条件：已发布 且 审核通过 且 公开 且 已到发布时间
            queryWrapper.eq(Post::getStatus, PostConstant.STATUS_PUBLISHED);
            queryWrapper.eq(Post::getAuditStatus, PostConstant.AUDIT_STATUS_PASSED);
            queryWrapper.eq(Post::getVisibility, PostConstant.VISIBILITY_PUBLIC);
            queryWrapper.le(Post::getPublishedAt, new Date());
        }
        //按发布时间倒序，草稿没有发布时间再按创建时间倒序
        queryWrapper.orderByDesc(Post::getPublishedAt);
        queryWrapper.orderByDesc(Post::getCreateTime);
        //分页查询（依赖 MybatisPlusConfig 里注册的分页插件）
        Page<Post> page = new Page<>(postQueryRequest.getPage(), postQueryRequest.getPageSize());
        Page<Post> postPage = this.page(page, queryWrapper);
        log.debug("帖子查询结果：total={}, records={}", postPage.getTotal(), postPage.getRecords().size());
        //转换成VO返回
        List<PostVO> records = new ArrayList<>();
        for(Post post : postPage.getRecords()) {
            records.add(toVO(post));
        }
        return new PageResult<>(postPage.getCurrent(), postPage.getSize(), postPage.getTotal(), records);
    }

    @Override
    public PostDetailVO getPostDetail(Long id) {
        if(id == null || id < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "传入id不合法");
        }
        Post post = getPostById(id);
        log.debug("查询帖子详情：postId={}", id);
        //不满足前台可见条件的帖子，只有作者本人和管理员能看
        LoginUser loginUser = userService.getLoginUser();
        boolean isAuthor = loginUser != null && loginUser.getUserId().equals(post.getUserId());
        if(!isVisibleToReader(post) && !isAuthor && !userService.isAdmin()) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);
        }
        PostDetailVO postDetailVO = toDetailVO(post);
        //浏览量+1（走SQL自增，避免并发覆盖）
        this.lambdaUpdate().eq(Post::getId, id).setSql("view_count = view_count + 1").update();
        postDetailVO.setViewCount((post.getViewCount() == null ? 0L : post.getViewCount()) + 1);
        return postDetailVO;
    }

    /**
     * 保存草稿：内容状态为草稿，审核状态回到未提交
     * @param post 待写入的帖子对象
     */
    private void applySaveDraft(Post post) {
        post.setStatus(PostConstant.STATUS_DRAFT);
        post.setAuditStatus(PostConstant.AUDIT_STATUS_NOT_SUBMITTED);
    }

    /**
     * 提交审核：审核开关打开时进入待审核；关闭时直接发布并补发布时间
     * @param post 待写入的帖子对象
     */
    private void applySubmitAudit(Post post) {
        if(auditEnabled) {
            post.setStatus(PostConstant.STATUS_DRAFT);
            post.setAuditStatus(PostConstant.AUDIT_STATUS_PENDING);
        } else {
            post.setStatus(PostConstant.STATUS_PUBLISHED);
            post.setAuditStatus(PostConstant.AUDIT_STATUS_PASSED);
            post.setPublishedAt(new Date());
        }
    }

    /**
     * 校验帖子当前状态能不能再提交审核
     * @param exist 数据库中的帖子
     */
    private void checkCanSubmitAudit(Post exist) {
        //被管理员下线的帖子，作者不能自己重新提交
        if(exist.getStatus() != null && exist.getStatus() == PostConstant.STATUS_OFFLINE) {
            throw new BusinessException(ErrorCode.NO_PERMISSION, "该帖子已被下线，请联系管理员");
        }
        //审核中的帖子不能重复提交
        if(exist.getAuditStatus() != null && exist.getAuditStatus() == PostConstant.AUDIT_STATUS_PENDING) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该帖子正在审核中，请勿重复提交");
        }
        //审核开关打开时，已审核通过并发布的帖子不需要再提交审核
        if(auditEnabled
                && exist.getStatus() != null && exist.getStatus() == PostConstant.STATUS_PUBLISHED
                && exist.getAuditStatus() != null && exist.getAuditStatus() == PostConstant.AUDIT_STATUS_PASSED) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "该帖子已发布，无需重复提交审核");
        }
    }

    /**
     * 判断帖子是否满足前台可见条件
     * is_delete=0（逻辑删除由框架自动拼接） AND status=1 AND audit_status=2 AND visibility=0 AND published_at<=NOW()
     * @param post 帖子
     * @return 是否对读者可见
     */
    private boolean isVisibleToReader(Post post) {
        if(post.getStatus() == null || post.getStatus() != PostConstant.STATUS_PUBLISHED) {
            return false;
        }
        if(post.getAuditStatus() == null || post.getAuditStatus() != PostConstant.AUDIT_STATUS_PASSED) {
            return false;
        }
        if(post.getVisibility() == null || post.getVisibility() != PostConstant.VISIBILITY_PUBLIC) {
            return false;
        }
        Date publishedAt = post.getPublishedAt();
        return publishedAt != null && !publishedAt.after(new Date());
    }

    /**
     * 根据id查询帖子（逻辑删除的查不到，查不到直接抛异常）
     * @param id 帖子id
     * @return 帖子
     */
    private Post getPostById(Long id) {
        Post post = this.getById(id);
        if(post == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "帖子不存在");
        }
        return post;
    }

    /**
     * 实体转列表视图（不含正文）
     * @param post 帖子
     * @return 列表视图
     */
    private PostVO toVO(Post post) {
        PostVO postVO = new PostVO();
        BeanUtils.copyProperties(post, postVO);
        return postVO;
    }

    /**
     * 实体转详情视图（带正文和审核明细）
     * @param post 帖子
     * @return 详情视图
     */
    private PostDetailVO toDetailVO(Post post) {
        PostDetailVO postDetailVO = new PostDetailVO();
        BeanUtils.copyProperties(post, postDetailVO);
        return postDetailVO;
    }

    /**
     * 校验新增参数
     */
    private void validateAddRequest(PostAddRequest request) {
        if(request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if(StringUtils.hasText(request.getTitle()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "标题不能为空");
        }
        if(StringUtils.hasText(request.getContent()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "内容不能为空");
        }
        validateTitle(request.getTitle());
        validateCommonFields(request.getSummary(), request.getCoverImage(),
                request.getAllowComment(), request.getVisibility());
    }

    /**
     * 校验管理员修改参数
     */
    private void validateUpdateRequest(PostUpdateRequest request) {
        if(request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if(request.getId() == null || request.getId() < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "传入id不合法");
        }
        validateTitle(request.getTitle());
        validateCommonFields(request.getSummary(), request.getCoverImage(),
                request.getAllowComment(), request.getVisibility());
    }

    /**
     * 校验用户编辑自己帖子的参数
     */
    private void validateEditorRequest(Long userId, PostEditorRequest request) {
        if(userId == null || userId < 1) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        if(request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if(request.getId() == null || request.getId() < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "传入id不合法");
        }
        validateTitle(request.getTitle());
        validateCommonFields(request.getSummary(), request.getCoverImage(),
                request.getAllowComment(), request.getVisibility());
    }

    /**
     * 校验审核参数
     */
    private void validateAuditRequest(PostAuditRequest request) {
        if(request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if(request.getId() == null || request.getId() < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "传入id不合法");
        }
        if(request.getApproved() == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "审核结果不能为空");
        }
        //拒绝必须说明原因，方便作者修改后重新提交
        if(Boolean.FALSE.equals(request.getApproved()) && StringUtils.hasText(request.getRemark()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "审核拒绝时必须填写审核意见");
        }
        if(request.getRemark() != null && request.getRemark().length() > PostConstant.AUDIT_REMARK_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,
                    "审核意见长度不能超过" + PostConstant.AUDIT_REMARK_MAX_LENGTH);
        }
    }

    /**
     * 校验帖子查询参数
     */
    private void validateQueryRequest(PostQueryRequest request) {
        if(request == null) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "请求参数不能为空");
        }
        if(request.getPage() < 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "页码不能小于1");
        }
        if(request.getPageSize() < 1 || request.getPageSize() > 100) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "每页数量必须在1到100之间");
        }
        validateCommonFields(null, null, request.getAllowComment(), request.getVisibility());
        //内容状态：0草稿 1已发布 2已下线
        if(isValidStatus(request.getStatus()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "内容状态值不合法");
        }
        //审核状态：0未提交 1待审核 2审核通过 3审核拒绝
        if(isValidAuditStatus(request.getAuditStatus()) == false) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "审核状态值不合法");
        }
    }

    /**
     * 校验标题长度
     */
    private void validateTitle(String title) {
        if(title != null && title.trim().length() > PostConstant.TITLE_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,
                    "标题长度不能超过" + PostConstant.TITLE_MAX_LENGTH);
        }
    }

    /**
     * 校验帖子公共字段（摘要、封面、评论开关、可见性）
     */
    private void validateCommonFields(String summary, String coverImage,
                                      Integer allowComment, Integer visibility) {
        if(summary != null && summary.length() > PostConstant.SUMMARY_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,
                    "摘要长度不能超过" + PostConstant.SUMMARY_MAX_LENGTH);
        }
        if(coverImage != null && coverImage.length() > PostConstant.COVER_IMAGE_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.PARAM_ERROR,
                    "封面图URL长度不能超过" + PostConstant.COVER_IMAGE_MAX_LENGTH);
        }
        //评论开关：允许/不允许
        if(allowComment != null && allowComment != PostConstant.ALLOW_COMMENT_YES
                && allowComment != PostConstant.ALLOW_COMMENT_NO) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "是否允许评论的值不合法");
        }
        //可见性：公开/私密
        if(visibility != null && visibility != PostConstant.VISIBILITY_PUBLIC
                && visibility != PostConstant.VISIBILITY_PRIVATE) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "可见性的值不合法");
        }
    }

    /**
     * 内容状态是否合法（不传视为合法）
     */
    private boolean isValidStatus(Integer status) {
        if(status == null) {
            return true;
        }
        return status == PostConstant.STATUS_DRAFT
                || status == PostConstant.STATUS_PUBLISHED
                || status == PostConstant.STATUS_OFFLINE;
    }

    /**
     * 审核状态是否合法（不传视为合法）
     */
    private boolean isValidAuditStatus(Integer auditStatus) {
        if(auditStatus == null) {
            return true;
        }
        return auditStatus == PostConstant.AUDIT_STATUS_NOT_SUBMITTED
                || auditStatus == PostConstant.AUDIT_STATUS_PENDING
                || auditStatus == PostConstant.AUDIT_STATUS_PASSED
                || auditStatus == PostConstant.AUDIT_STATUS_REJECTED;
    }
}