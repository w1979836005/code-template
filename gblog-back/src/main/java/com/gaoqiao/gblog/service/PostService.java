package com.gaoqiao.gblog.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.gaoqiao.gblog.common.DeleteRequest;
import com.gaoqiao.gblog.common.PageResult;
import com.gaoqiao.gblog.model.domain.Post;
import com.gaoqiao.gblog.model.dto.post.PostAddRequest;
import com.gaoqiao.gblog.model.dto.post.PostEditorRequest;
import com.gaoqiao.gblog.model.dto.post.PostQueryRequest;
import com.gaoqiao.gblog.model.dto.post.PostUpdateRequest;
import com.gaoqiao.gblog.model.vo.post.PostDetailVO;
import com.gaoqiao.gblog.model.vo.post.PostVO;

/**
* @author 19798
* @description 针对表【post(帖子表)】的数据库操作Service
* @createDate 2026-12-10 23:54:16
*/
public interface PostService extends IService<Post> {

    /**
     * 新增帖子（登录用户都可以发布）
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
