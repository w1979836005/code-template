# code-template

前后端开发初始模块（由 gblog 项目整理而来），包含后端 Spring Boot 模板、前端 Vue 模板，以及早期的页面设计稿参考。

## 目录结构

| 模块 | 说明 |
| --- | --- |
| `springboot-template` | 后端模板：Spring Boot 3.5 + MyBatis-Plus + MySQL + JWT + Knife4j，端口 `8081`，接口前缀 `/api` |
| `vue-template` | 前端模板：Vue 3 + Vite + TypeScript + Pinia + Vue Router + Tailwind CSS，开发端口 `5173` |
| `ui-design` | 页面设计稿（静态 HTML/CSS 参考） |

## 后端 springboot-template

环境：JDK 17、Maven（仓库自带 `mvnw` 包装器）、MySQL 8.0+。

```sh
cd springboot-template

# 1. 初始化数据库（脚本会创建 gblog 库并建表，可重复执行）
mysql -h127.0.0.1 -P3306 -uroot -p < sql/create_table.sql

# 2. 按需修改 src/main/resources/application.yaml 中的 spring.datasource 配置

# 3. 启动（默认读取 application.yaml，可用参数临时覆盖数据源）
./mvnw spring-boot:run
./mvnw spring-boot:run -Dspring-boot.run.arguments="--spring.datasource.url=jdbc:mysql://127.0.0.1:3306/gblog?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true"

# 4. 打包 / 跑测试
./mvnw -DskipTests package
./mvnw test
```

- 入口类：`com.gaoqiao.template.SpringbootTemplateApplication`
- 健康检查：`GET http://127.0.0.1:8081/api/health`
- 接口文档：`http://127.0.0.1:8081/api/swagger-ui.html`（或 `/api/doc.html`）
- 业务配置前缀：`app.*`（`app.post.audit-enabled` 审核开关、`app.log.max-history` 日志保留天数）
- 运行期日志写入 `springboot-template/logs/`，上传文件写入 `springboot-template/uploads/`（由 `app.home` 定位到模块目录）

## 前端 vue-template

环境：Node.js `^22.18.0 || >=24.12.0`。

```sh
cd vue-template
npm install
npm run dev        # 开发，默认 http://127.0.0.1:5173
npm run build      # 类型检查 + 生产构建，产物在 dist/
npm run preview    # 预览构建产物
```

前端目前为纯界面层（数据走本地 mock），接后端时把接口地址指向 `http://127.0.0.1:8081/api` 即可，可在 `vite.config.ts` 里加 `server.proxy`。

## 说明

- Java 根包为 `com.gaoqiao.template`。
- 数据库名沿用 `gblog`，建表脚本在 `springboot-template/sql/`。
