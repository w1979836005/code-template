package com.gaoqiao.gblog.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.gaoqiao.gblog.common.DeleteRequest;
import com.gaoqiao.gblog.common.ErrorCode;
import com.gaoqiao.gblog.common.PageResult;
import com.gaoqiao.gblog.common.UserRoleEnum;
import com.gaoqiao.gblog.exception.BusinessException;
import com.gaoqiao.gblog.model.domain.Post;
import com.gaoqiao.gblog.model.dto.post.*;
import com.gaoqiao.gblog.model.dto.user.LoginUser;
import com.gaoqiao.gblog.model.vo.post.PostDetailVO;
import com.gaoqiao.gblog.model.vo.post.PostVO;
import com.gaoqiao.gblog.service.PostService;
import com.gaoqiao.gblog.mapper.PostMapper;
import com.gaoqiao.gblog.utils.AuthUtil;
import org.springframework.beans.BeanUtils;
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
@Service
public class PostServiceImpl extends ServiceImpl<PostMapper, Post>
    implements PostService{
    /** 状态：草稿 */
    private static final int STATUS_DRAFT = 0;
    /** 状态：已发布 */
    private static final int STATUS_PUBLISHED = 1;
    /** 状态：下线 */
    private static final int STATUS_OFFLINE = 2;
    /** 状态：审核中 */
    private static final int STATUS_AUDITING = 3;
    /** 可见性：公开 */
    private static final int VISIBILITY_PUBLIC = 0;

    @Override
    public PostDetailVO addPost(PostAddRequest postAddRequest) {
        //校验请求参数
        validateAddRequest(postAddRequest);
        //发布人从token里取，不信任前端传参
        LoginUser loginUser = requireLoginUser();
        //构建入库post
        Post post = new Post();
        post.setUserId(loginUser.getUserId());
        post.setTitle(postAddRequest.getTitle().trim());
        post.setContent(postAddRequest.getContent());
        post.setSummary(postAddRequest.getSummary());
        post.setCoverImage(postAddRequest.getCoverImage());
        //状态：不传默认草稿，用户不能自己直接下线
        int status = postAddRequest.getStatus() == null ? STATUS_DRAFT : postAddRequest.getStatus();
        if(status == STATUS_OFFLINE) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "状态不合法，只能是草稿、已发布或审核中");
        }
        post.setStatus(status);
        //评论开关：不传默认允许；可见性：不传默认公开
        post.setAllowComment(postAddRequest.getAllowComment() == null ? 0 : postAddRequest.getAllowComment());
        post.setVisibility(postAddRequest.getVisibility() == null ? VISIBILITY_PUBLIC : postAddRequest.getVisibility());
        //直接发布时补发布时间
        if(status == STATUS_PUBLISHED) {
            post.setPublishedAt(new Date());
        }
        //入库（创建时间、更新时间、浏览量由数据库维护）
        boolean result = this.save(post);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "发布失败，请重试");
        }
        //返回数据库中最新的数据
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
        LoginUser operator = requireLoginUser();
        boolean isAdmin = UserRoleEnum.of(operator.getUserRole()).satisfy(UserRoleEnum.ADMIN);
        //作者本人可以删自己的，管理员可以删任何人的
        if(!isAdmin && !operator.getUserId().equals(target.getUserId())) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);
        }
        //逻辑删除
        boolean result = this.removeById(id);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "删除失败");
        }
    }

    @Override
    public PostDetailVO updatePost(PostUpdateRequest postUpdateRequest) {
        //校验请求参数
        validateUpdateRequest(postUpdateRequest);
        //查询数据库是否有该帖子
        Post exist = getPostById(postUpdateRequest.getId());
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
        //状态：管理员可以改成任意状态，首次发布时补发布时间
        if(postUpdateRequest.getStatus() != null) {
            updatePost.setStatus(postUpdateRequest.getStatus());
            if(postUpdateRequest.getStatus() == STATUS_PUBLISHED && exist.getPublishedAt() == null) {
                updatePost.setPublishedAt(new Date());
            }
        }
        //入库更新（更新时间由数据库自动维护）
        boolean result = this.updateById(updatePost);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "更新失败，请重试");
        }
        //返回数据库中最新的数据
        return toDetailVO(getPostById(exist.getId()));
    }

    @Override
    public PostDetailVO editorPost(Long userId, PostEditorRequest postEditorRequest) {
        //校验请求参数
        validateEditorRequest(userId, postEditorRequest);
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
        //状态：用户只能保存草稿或发布，下线、审核中由管理员控制
        if(postEditorRequest.getStatus() != null) {
            int status = postEditorRequest.getStatus();
            if(status != STATUS_DRAFT && status != STATUS_PUBLISHED) {
                throw new BusinessException(ErrorCode.PARAM_ERROR, "状态不合法，只能保存草稿或发布");
            }
            //被管理员下线的帖子，不能自己重新发布
            if(exist.getStatus() != null && exist.getStatus() == STATUS_OFFLINE) {
                throw new BusinessException(ErrorCode.NO_PERMISSION, "该帖子已被下线，请联系管理员");
            }
            updatePost.setStatus(status);
            if(status == STATUS_PUBLISHED && exist.getPublishedAt() == null) {
                updatePost.setPublishedAt(new Date());
            }
        }
        //入库更新（更新时间由数据库自动维护）
        boolean result = this.updateById(updatePost);
        if(!result) {
            throw new BusinessException(ErrorCode.ERROR, "更新失败，请重试");
        }
        //返回数据库中最新的数据
        return toDetailVO(getPostById(exist.getId()));
    }

    @Override
    public PageResult<PostVO> listPost(PostQueryRequest postQueryRequest) {
        //校验分页参数
        validateQueryRequest(postQueryRequest);
        //构建查询条件
        LambdaQueryWrapper<Post> queryWrapper = new LambdaQueryWrapper<>();
        //列表不查正文（mediumtext 字段，只有详情才需要）
        queryWrapper.select(Post::getId, Post::getUserId, Post::getTitle, Post::getStatus, Post::getSummary,
                Post::getCoverImage, Post::getPublishedAt, Post::getViewCount, Post::getAllowComment,
                Post::getVisibility, Post::getCreateTime, Post::getUpdateTime);
        //关键词：标题模糊匹配
        queryWrapper.like(StringUtils.hasText(postQueryRequest.getKeyword()), Post::getTitle, postQueryRequest.getKeyword());
        queryWrapper.eq(postQueryRequest.getUserId() != null, Post::getUserId, postQueryRequest.getUserId());
        queryWrapper.eq(postQueryRequest.getAllowComment() != null, Post::getAllowComment, postQueryRequest.getAllowComment());
        //管理员可以按状态、可见性查所有帖子；普通用户和游客只能看已发布且公开的帖子
        if(isAdmin()) {
            queryWrapper.eq(postQueryRequest.getStatus() != null, Post::getStatus, postQueryRequest.getStatus());
            queryWrapper.eq(postQueryRequest.getVisibility() != null, Post::getVisibility, postQueryRequest.getVisibility());
        } else {
            queryWrapper.eq(Post::getStatus, STATUS_PUBLISHED);
            queryWrapper.eq(Post::getVisibility, VISIBILITY_PUBLIC);
        }
        //按发布时间倒序，草稿没有发布时间再按创建时间倒序
        queryWrapper.orderByDesc(Post::getPublishedAt);
        queryWrapper.orderByDesc(Post::getCreateTime);
        //分页查询（依赖 MybatisPlusConfig 里注册的分页插件）
        Page<Post> page = new Page<>(postQueryRequest.getPage(), postQueryRequest.getPageSize());
        Page<Post> postPage = this.page(page, queryWrapper);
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
        //未发布或不公开的帖子，只有作者本人和管理员能看
        LoginUser loginUser = AuthUtil.getLoginUser();
        boolean isAuthor = loginUser != null && loginUser.getUserId().equals(post.getUserId());
        boolean visible = post.getStatus() != null && post.getStatus() == STATUS_PUBLISHED
                && post.getVisibility() != null && post.getVisibility() == VISIBILITY_PUBLIC;
        if(!visible && !isAuthor && !isAdmin()) {
            throw new BusinessException(ErrorCode.NO_PERMISSION);
        }
        PostDetailVO postDetailVO = toDetailVO(post);
        //浏览量+1（走SQL自增，避免并发覆盖）
        this.lambdaUpdate().eq(Post::getId, id).setSql("view_count = view_count + 1").update();
        postDetailVO.setViewCount((post.getViewCount() == null ? 0L : post.getViewCount()) + 1);
        return postDetailVO;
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
     * 获取当前登录用户（没登录直接抛异常）
     * @return 当前登录用户
     */
    private LoginUser requireLoginUser() {
        LoginUser loginUser = AuthUtil.getLoginUser();
        if(loginUser == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        return loginUser;
    }

    /**
     * 当前请求人是不是管理员（未登录按游客处理）
     * @return 是否管理员
     */
    private boolean isAdmin() {
        LoginUser loginUser = AuthUtil.getLoginUser();
        return loginUser != null && UserRoleEnum.of(loginUser.getUserRole()).satisfy(UserRoleEnum.ADMIN);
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
     * 实体转详情视图（带正文）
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
                request.getAllowComment(), request.getVisibility(), request.getStatus());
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
                request.getAllowComment(), request.getVisibility(), request.getStatus());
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
                request.getAllowComment(), request.getVisibility(), request.getStatus());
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
        validateCommonFields(null, null, request.getAllowComment(), request.getVisibility(), request.getStatus());
    }

    /**
     * 校验标题长度
     */
    private void validateTitle(String title) {
        if(title != null && title.trim().length() > 200) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "标题长度不能超过200");
        }
    }

    /**
     * 校验帖子公共字段（摘要、封面、评论开关、可见性、状态）
     */
    private void validateCommonFields(String summary, String coverImage,
                                      Integer allowComment, Integer visibility, Integer status) {
        if(summary != null && summary.length() > 500) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "摘要长度不能超过500");
        }
        if(coverImage != null && coverImage.length() > 512) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "封面图URL长度不能超过512");
        }
        //评论开关：0允许 1不允许
        if(allowComment != null && allowComment != 0 && allowComment != 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "是否允许评论的值不合法");
        }
        //可见性：0公开 1私密
        if(visibility != null && visibility != 0 && visibility != 1) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "可见性的值不合法");
        }
        //状态：0草稿 1已发布 2下线 3审核中
        if(status != null && (status < STATUS_DRAFT || status > STATUS_AUDITING)) {
            throw new BusinessException(ErrorCode.PARAM_ERROR, "状态值不合法");
        }
    }
}
