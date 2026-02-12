# Build stage
FROM node:24 AS builder

WORKDIR /app

# 设置环境变量为开发模式，确保安装 devDependencies (包含 @nestjs/cli)
ENV NODE_ENV=development

# 复制依赖定义文件
COPY package.json ./

# 配置 npm 镜像源
RUN npm config set registry https://registry.npmmirror.com/

# 安装依赖（增加重试机制和忽略脚本错误）
RUN npm install --no-audit --progress=false --verbose

# 复制源代码
COPY . .

# 执行构建
RUN npm run build

# Production stage
FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# 复制构建产物和 package.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/db ./db
COPY --from=builder /app/package.json ./package.json

# 配置 npm 镜像源并仅安装生产依赖
RUN npm config set registry https://registry.npmmirror.com/ && \
    npm config set strict-ssl false && \
    npm install --omit=dev --no-audit --progress=false

EXPOSE 3000

CMD ["node", "dist/main.js"]
