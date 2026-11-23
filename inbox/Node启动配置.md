# Node启动配置

- node-options=--openssl-legacy-provider 选 .npmrc 而不是在 package.json 的 scripts 里内联 NODE_OPTIONS=...，原因是内联写法在 Windows cmd 下不认（要么加 cross-env 依赖，要么 Windows 同事跑不了）。.npmrc 的 node-options 由 npm 自己注入环境变量，跨平台一致，也不用新增依赖
