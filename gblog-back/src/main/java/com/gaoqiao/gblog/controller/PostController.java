package com.gaoqiao.gblog.controller;

import com.gaoqiao.gblog.annotation.AuthCheck;
import com.gaoqiao.gblog.common.*;
import com.gaoqiao.gblog.exception.BusinessException;
import com.gaoqiao.gblog.model.dto.post.*;
import com.gaoqiao.gblog.model.dto.user.LoginUser;
import com.gaoqiao.gblog.model.vo.post.PostDetailVO;
import com.gaoqiao.gblog.model.vo.post.PostVO;
import com.gaoqiao.gblog.service.PostService;
import com.gaoqiao.gblog.utils.AuthUtil;
import jakarta.annotation.Resource;
import org.springframework.web.bind.annotation.*;

/**
 * 帖子控制器
 */
@RestController
@RequestMapping("/post")
public class PostController {
    @Resource
    private PostService postService;

    /**
     * 新增帖子（登录都可以发布，可保存草稿或提交审核）
     * @param postAddRequest 帖子新增请求体
     * @return 帖子详情视图
     */
    @PostMapping("/add")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<PostDetailVO> addPost(@RequestBody PostAddRequest postAddRequest) {
        PostDetailVO postDetailVO = postService.addPost(postAddRequest);
        return ResultUtil.success(postDetailVO);
    }

    /**
     * 删除帖子（作者删自己的，管理员删任何人的）
     * @param deleteRequest 删除请求体
     * @return 是否成功
     */
    @DeleteMapping("/delete")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<Void> deletePost(@RequestBody DeleteRequest deleteRequest) {
        postService.deletePost(deleteRequest);
        return ResultUtil.success();
    }

    /**
     * 修改帖子（管理员修改）
     * @param postUpdateRequest 管理员修改请求体
     * @return 修改后的帖子详情
     */
    @PostMapping("/update")
    @AuthCheck(userRole = UserRoleEnum.ADMIN)
    public BaseResponse<PostDetailVO> updatePost(@RequestBody PostUpdateRequest postUpdateRequest) {
        PostDetailVO postDetailVO = postService.updatePost(postUpdateRequest);
        return ResultUtil.success(postDetailVO);
    }

    /**
     * 修改帖子（用户只能改自己的）
     * @param postEditorRequest 用户编辑请求体
     * @return 编辑后的帖子详情
     */
    @PostMapping("/editor")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<PostDetailVO> editorPost(@RequestBody PostEditorRequest postEditorRequest) {
        //当前登录用户id从token里取，不信任前端传参
        LoginUser loginUser = AuthUtil.getLoginUser();
        if(loginUser == null) {
            throw new BusinessException(ErrorCode.NOT_LOGIN);
        }
        PostDetailVO postDetailVO = postService.editorPost(loginUser.getUserId(), postEditorRequest);
        return ResultUtil.success(postDetailVO);
    }

    /**
     * 提交审核（作者提交自己的帖子，审核开关关闭时提交即发布）
     * @param id 帖子id
     * @return 提交后的帖子详情
     */
    @PostMapping("/submit-audit")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<PostDetailVO> submitAudit(@RequestParam Long id) {
        PostDetailVO postDetailVO = postService.submitAudit(id);
        return ResultUtil.success(postDetailVO);
    }

    /**
     * 审核帖子（管理员通过即发布，拒绝则退回草稿并记录原因）
     * @param postAuditRequest 审核请求体
     * @return 审核后的帖子详情
     */
    @PostMapping("/audit")
    @AuthCheck(userRole = UserRoleEnum.ADMIN)
    public BaseResponse<PostDetailVO> auditPost(@RequestBody PostAuditRequest postAuditRequest) {
        PostDetailVO postDetailVO = postService.auditPost(postAuditRequest);
        return ResultUtil.success(postDetailVO);
    }

    /**
     * 下线帖子（管理员，审核状态保持不变）
     * @param id 帖子id
     * @return 下线后的帖子详情
     */
    @PostMapping("/offline")
    @AuthCheck(userRole = UserRoleEnum.ADMIN)
    public BaseResponse<PostDetailVO> offlinePost(@RequestParam Long id) {
        PostDetailVO postDetailVO = postService.offlinePost(id);
        return ResultUtil.success(postDetailVO);
    }

    /**
     * 分页查询帖子（游客只能看到满足前台可见条件的帖子）
     * @param postQueryRequest 帖子查询请求体
     * @return 分页结果
     */
    @PostMapping("/list")
    @AuthCheck(userRole = UserRoleEnum.GUEST)
    public BaseResponse<PageResult<PostVO>> listPost(@RequestBody PostQueryRequest postQueryRequest) {
        PageResult<PostVO> pageResult = postService.listPost(postQueryRequest);
        return ResultUtil.success(pageResult);
    }

    /**
     * 获取单篇帖子详情
     * @param id 帖子id
     * @return 帖子详情
     */
    @GetMapping("/detail")
    @AuthCheck(userRole = UserRoleEnum.GUEST)
    public BaseResponse<PostDetailVO> getPostDetail(@RequestParam Long id) {
        PostDetailVO postDetailVO = postService.getPostDetail(id);
        return ResultUtil.success(postDetailVO);
    }
}