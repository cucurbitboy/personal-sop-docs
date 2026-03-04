# 术语库学习记录

1. mvn clean 会清除 term-serivce/target 目录
2. 目录说明

    ```bash
    term-service
    ├── src
    │   ├── main
    │   │   ├── java
    │   │   └── resources
    │   └── test
    │       ├── java
    │       └── resources
    └── pom.xml
    <!-- 静态资源与配置根目录 -->
    src/main/resources/
            ├── bootstrap.yml                    # 启动阶段配置（端口、Nacos）
            ├── logback-spring.xml               # 日志配置（引用父项目 logback）
            ├── META-INF/
            │   ├── spring.factories             # Spring  SPI：注册监听器
            │   └── additional-spring-configuration-metadata.json  # 配置元数据（IDE 提示）
            └── db/migration/V1_0_3/            # 数据库迁移脚本（建表 + 注释 + 索引）
                ├── V1_0_3_concept_domain.sql
                ├── V1_0_3_operation_log.sql
                ├── V1_0_3_value.sql
                ├── V1_0_3_relate_word.sql
                ├── V1_0_3_term_library_version.sql
                ├── V1_0_3_term.sql
                ├── V1_0_3_term_library.sql
                ├── V1_0_3_term_type.sql
                ├── V1_0_3_term_import.sql
                ├── V1_0_3_term_quick.sql
                ├── V1_0_3_term_library_authority.sql
                └── V1_0_3_task_manage.sql
    ```
