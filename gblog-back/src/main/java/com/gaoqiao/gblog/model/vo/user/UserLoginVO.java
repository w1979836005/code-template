package com.gaoqiao.gblog.model.vo.user;

import lombok.Data;

@Data
public class UserLoginVO {
    private String token;
    private UserVO userVO;
}
