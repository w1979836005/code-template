package com.gaoqiao.template.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.gaoqiao.template.common.DeleteRequest;
import com.gaoqiao.template.common.PageResult;
import com.gaoqiao.template.model.domain.Post;
import com.gaoqiao.template.model.dto.post.PostAddRequest;
import com.gaoqiao.template.model.dto.post.PostAuditRequest;
import com.gaoqiao.template.model.dto.post.PostEditorRequest;
import com.gaoqiao.template.model.dto.post.PostQueryRequest;
import com.gaoqiao.template.model.dto.post.PostUpdateRequest;
import com.gaoqiao.template.model.vo.post.PostDetailVO;
import com.gaoqiao.template.model.vo.post.PostVO;

/**
* @author 19798
* @description 针对表【post(帖子表)】的数据库操作Service
* @createDate 2026-12-10 23:54:16
*/
public interface PostService extends IService<Post> {

    /**
     * 新增帖子（登录用户都可以发布，可保存草稿或提交审核）
     * @param postAddRequest 帖子新增请求体
     * @return 帖子详情视图
     */
    PostDetailVO addPost(PostAddRequest postAddRequest);

    /**
     * 删除帖子（作者删自己的，管理员删任何人的）
     * @param deleteRequest 删除请求体
     */
    void deletePost(DeleteRequest deleteRequest);

    /**
     * 管理员修改帖子
     * @param postUpdateRequest 管理员修改请求体
     * @return 修改后的帖子详情
     */
    PostDetailVO updatePost(PostUpdateRequest postUpdateRequest);

    /**
     * 用户修改自己的帖子
     * @param userId 当前登录用户id
     * @param postEditorRequest 用户编辑请求体
     * @return 编辑后的帖子详情
     */
    PostDetailVO editorPost(Long userId, PostEditorRequest postEditorRequest);

    /**
     * 作者提交自己的帖子去审核（审核开关关闭时提交即发布）
     * @param id 帖子id
     * @return 提交后的帖子详情
     */
    PostDetailVO submitAudit(Long id);

    /**
     * 管理员审核帖子（通过即发布，拒绝则退回草稿并记录原因）
     * @param postAuditRequest 审核请求体
     * @return 审核后的帖子详情
     */
    PostDetailVO auditPost(PostAuditRequest postAuditRequest);

    /**
     * 管理员下线帖子（审核状态保持不变）
     * @param id 帖子id
     * @return 下线后的帖子详情
     */
    PostDetailVO offlinePost(Long id);

    /**
     * 分页查询帖子
     * @param postQueryRequest 帖子查询请求体
     * @return 分页结果
     */
    PageResult<PostVO> listPost(PostQueryRequest postQueryRequest);

    /**
     * 获取单篇帖子详情
     * @param id 帖子id
     * @return 帖子详情
     */
    PostDetailVO getPostDetail(Long id);
}