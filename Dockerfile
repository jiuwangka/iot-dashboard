# --- 阶段 1：依赖安装 ---
FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# --- 阶段 2：项目构建 ---
FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 1. 声明这些变量是构建期参数（ARG）例如：ws://your_mqtt_broker_host:port/mqtt
ARG NEXT_PUBLIC_MQTT_HOST=wss://iot.jiuwangka.us.ci:8084/mqtt
ARG NEXT_PUBLIC_MQTT_USER=emqx_test
ARG NEXT_PUBLIC_MQTT_PASS=emqx_test
# 禁用 Next.js 遥测数据收集
ENV NEXT_TELEMETRY_DISABLED=1
ENV INFLUX_URL=http://your_influxdb_host:8181
ENV INFLUX_TOKEN=your_influxdb_token_here
ENV INFLUX_DATABASE=your_influxdb_database_here
ENV NEXT_PUBLIC_MQTT_HOST=$NEXT_PUBLIC_MQTT_HOST
ENV NEXT_PUBLIC_MQTT_USER=$NEXT_PUBLIC_MQTT_USER
ENV NEXT_PUBLIC_MQTT_PASS=$NEXT_PUBLIC_MQTT_PASS
ENV NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=6xq6v4h8p4yIFUt6MuZASpdjQD9ti+THN4DgvH/5YHM=
RUN npm run build

# --- 阶段 3：运行环境 ---
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# 创建非 root 用户运行，提高 VPS 安全性
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# 只拷贝构建后的核心文件
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000

# 启动服务
CMD ["node", "server.js"]