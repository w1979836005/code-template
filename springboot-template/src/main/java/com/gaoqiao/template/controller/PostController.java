package com.gaoqiao.template.controller;

import com.gaoqiao.template.annotation.AuthCheck;
import com.gaoqiao.template.common.*;
import com.gaoqiao.template.model.dto.post.*;
import com.gaoqiao.template.model.dto.user.LoginUser;
import com.gaoqiao.template.model.vo.post.PostDetailVO;
import com.gaoqiao.template.model.vo.post.PostVO;
import com.gaoqiao.template.service.PostService;
import com.gaoqiao.template.service.UserService;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

/**
 * 帖子控制器
 */
@Slf4j
@RestController
@RequestMapping("/post")
public class PostController {
    @Resource
    private PostService postService;

    @Resource
    private UserService userService;

    /**
     * 新增帖子（登录都可以发布，可保存草稿或提交审核）
     * @param postAddRequest 帖子新增请求体
     * @return 帖子详情视图
     */
    @PostMapping("/add")
    @AuthCheck(userRole = UserRoleEnum.USER)
    public BaseResponse<PostDetailVO> addPost(@RequestBody PostAddRequest postAddRequest) {
        LoginUser loginUser = userService.requireLoginUser();
        log.info("新增帖子请求：userId={}, account={}, title={}, submitAudit={}",
                loginUser.getUserId(), loginUser.getUserAccount(),
                postAddRequest.getTitle(), postAddRequest.getSubmitAudit());
        PostDetailVO postDetailVO = postService.addPost(postAddRequest);
        log.info("新增帖子完成：postId={}, status={}, auditStatus={}",
                postDetailVO.getId(), postDetailVO.getStatus(), postDetailVO.getAuditStatus());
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
        LoginUser operator = userService.requireLoginUser();
        log.info("删除帖子请求：operatorId={}, account={}, postId={}",
                operator.getUserId(), operator.getUserAccount(), deleteRequest.getId());
        postService.deletePost(deleteRequest);
        log.info("删除帖子完成：postId={}", deleteRequest.getId());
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
        LoginUser operator = userService.requireLoginUser();
        log.info("修改帖子请求：operatorId={}, account={}, postId={}",
                operator.getUserId(), operator.getUserAccount(), postUpdateRequest.getId());
        PostDetailVO postDetailVO = postService.updatePost(postUpdateRequest);
        log.info("修改帖子完成：postId={}, title={}", postDetailVO.getId(), postDetailVO.getTitle());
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
        LoginUser loginUser = userService.requireLoginUser();
        log.info("编辑帖子请求：userId={}, account={}, postId={}, submitAudit={}",
                loginUser.getUserId(), loginUser.getUserAccount(),
                postEditorRequest.getId(), postEditorRequest.getSubmitAudit());
        PostDetailVO postDetailVO = postService.editorPost(loginUser.getUserId(), postEditorRequest);
        log.info("编辑帖子完成：postId={}, status={}, auditStatus={}",
                postDetailVO.getId(), postDetailVO.getStatus(), postDetailVO.getAuditStatus());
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
        LoginUser loginUser = userService.requireLoginUser();
        log.info("提交审核请求：userId={}, account={}, postId={}",
                loginUser.getUserId(), loginUser.getUserAccount(), id);
        PostDetailVO postDetailVO = postService.submitAudit(id);
        log.info("提交审核完成：postId={}, status={}, auditStatus={}",
                postDetailVO.getId(), postDetailVO.getStatus(), postDetailVO.getAuditStatus());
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
        LoginUser auditor = userService.requireLoginUser();
        log.info("审核帖子请求：auditorId={}, account={}, postId={}, approved={}",
                auditor.getUserId(), auditor.getUserAccount(),
                postAuditRequest.getId(), postAuditRequest.getApproved());
        PostDetailVO postDetailVO = postService.auditPost(postAuditRequest);
        log.info("审核帖子完成：postId={}, status={}, auditStatus={}",
                postDetailVO.getId(), postDetailVO.getStatus(), postDetailVO.getAuditStatus());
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
        LoginUser operator = userService.requireLoginUser();
        log.info("下线帖子请求：operatorId={}, account={}, postId={}",
                operator.getUserId(), operator.getUserAccount(), id);
        PostDetailVO postDetailVO = postService.offlinePost(id);
        log.info("下线帖子完成：postId={}, status={}", postDetailVO.getId(), postDetailVO.getStatus());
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
        LoginUser loginUser = userService.getLoginUser();
        log.info("分页查询帖子：userId={}, page={}, pageSize={}, keyword={}, userIdFilter={}",
                loginUser == null ? null : loginUser.getUserId(),
                postQueryRequest.getPage(), postQueryRequest.getPageSize(),
                postQueryRequest.getKeyword(), postQueryRequest.getUserId());
        PageResult<PostVO> pageResult = postService.listPost(postQueryRequest);
        log.info("分页查询帖子完成：total={}, records={}", pageResult.getTotal(), pageResult.getRecords().size());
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
        LoginUser loginUser = userService.getLoginUser();
        log.info("查询帖子详情：postId={}, userId={}", id, loginUser == null ? null : loginUser.getUserId());
        PostDetailVO postDetailVO = postService.getPostDetail(id);
        log.info("查询帖子详情完成：postId={}, title={}, viewCount={}",
                postDetailVO.getId(), postDetailVO.getTitle(), postDetailVO.getViewCount());
        return ResultUtil.success(postDetailVO);
    }
}