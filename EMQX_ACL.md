# EMQX ACL 访问控制规则配置指南

本文档介绍如何在 **EMQX** (v5 / v4) 中针对物联网控制台配置严格的访问控制列表（ACL）规则，确保前端暴露账号具备最小权限原则（只读订阅），防止未授权控制指令下发。

---

## 🎯 权限设计原则

| 角色 / 客户端 | 账号示例 | 允许操作 | 目标主题 (Topic) | 行为定义 |
| :--- | :--- | :--- | :--- | :--- |
| **前端 Web 客户端** (暴露在浏览器) | `emqx_test` | **Subscribe (订阅)** | `device/esp32s3/data` | **只读**接收传感器遥测数据，禁止向任何主题 Publish |
| **后端 API 服务** (运行于 Next.js Server) | `api_server` 或管理员账号 | **Publish (发布)** | `device/esp32s3/control` | 经鉴权与数据库审计后下发控制指令 |
| **ESP32-S3 硬件端** | `esp32s3` | **Publish / Subscribe** | Publish: `device/esp32s3/data`<br>Subscribe: `device/esp32s3/control` | 上报传感器数据 & 监听下发指令 |

---

## 方案一：通过 EMQX Dashboard 可视化配置 (推荐)

### 1. 登录 EMQX 管理控制台
通常地址为 `http://your-emqx-host:18083`，默认账号 `admin`，密码 `public`。

### 2. 进入「访问控制 (Access Control)」 -> 「授权 (Authorization)」
选择您的授权数据源（通常为 **内置数据库 (Built-in Database)** 或 **文件 (File)**）。

### 3. 为前端账号添加规则 (以 `emqx_test` 为例)

1. 点击 **添加规则 (Add Rule)**
2. 配置 **允许订阅**：
   - **客户端类型**: `Username`
   - **值**: `emqx_test`
   - **操作 (Action)**: `订阅 (subscribe)`
   - **主题 (Topic)**: `device/esp32s3/data`
   - **权限 (Permission)**: `允许 (allow)`
3. 配置 **禁止发布**：
   - **客户端类型**: `Username`
   - **值**: `emqx_test`
   - **操作 (Action)**: `发布 (publish)`
   - **主题 (Topic)**: `#` (匹配所有主题，特别是 `device/esp32s3/control`)
   - **权限 (Permission)**: `拒绝 (deny)`

> 💡 **提示**：EMQX 规则自上而下匹配，请确保 **允许订阅** 规则排在最前面，最后的兜底规则设为拒绝。

---

## 方案二：基于文件模式 (`acl.conf`) 配置

如果您使用的是 EMQX 文件授权模式，请在 `acl.conf` 或相关配置文件中添加以下规则段：

```erlang
%% ========================================================
%% 1. 前端浏览器只读账号 (emqx_test)
%% ========================================================
%% 允许且仅允许订阅 ESP32-S3 遥测数据
{allow, {username, "^emqx_test$"}, subscribe, ["device/esp32s3/data"]}.

%% 拒绝向控制主题及任何主题发布消息
{deny, {username, "^emqx_test$"}, publish, ["device/esp32s3/control", "#"]}.

%% ========================================================
%% 2. 后端服务端控制账号 (api_server)
%% ========================================================
%% 允许 Next.js 后端 /api/control 向设备下发控制指令
{allow, {username, "^api_server$"}, publish, ["device/esp32s3/control"]}.

%% ========================================================
%% 3. ESP32-S3 硬件端
%% ========================================================
%% 允许硬件发布数据与接收控制指令
{allow, {clientid, "^esp32.*"}, publish, ["device/esp32s3/data"]}.
{allow, {clientid, "^esp32.*"}, subscribe, ["device/esp32s3/control"]}.

%% 默认其他未匹配行为全部拒绝
{deny, all}.
```

---

## 方案三：环境变量分流配置

Next.js 代码已更新，支持在 `.env.local` 中为服务端与前端配置分离的账号：

```env
# ====== 前端公开账号 (仅订阅权限) ======
NEXT_PUBLIC_MQTT_HOST=wss://your-mqtt-broker:8084/mqtt
NEXT_PUBLIC_MQTT_USER=emqx_test
NEXT_PUBLIC_MQTT_PASS=emqx_test

# ====== 后端专用账号 (可选，用于 /api/control 下发控制) ======
# 若不填写，默认使用 NEXT_PUBLIC_MQTT_*；建议配置具有 publish 权限的专用账号
MQTT_SERVER_USER=api_server
MQTT_SERVER_PASS=your_secure_password
```
