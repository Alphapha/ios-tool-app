# iOS Tool App

一个基于 WebView + Python 后端的工具类 iOS 应用，包含计算器、天气查询、待办事项和励志名言等功能。

## 项目结构

```
ap/
├── backend/           # Python 后端 API (FastAPI)
│   ├── main.py        # 主入口文件
│   ├── requirements.txt # 依赖列表
│   └── .env           # 环境配置
├── frontend/          # 前端 Web 界面
│   ├── index.html     # 主页面
│   ├── styles.css     # 样式文件
│   └── app.js         # 前端逻辑
└── ios/               # iOS 应用项目
    └── ToolApp/       # Xcode 项目
        ├── ToolApp/
        │   ├── AppDelegate.swift
        │   ├── SceneDelegate.swift
        │   ├── ViewController.swift
        │   ├── Main.storyboard
        │   ├── LaunchScreen.storyboard
        │   ├── Assets.xcassets/
        │   ├── web/          # 嵌入的网页资源
        │   │   ├── index.html
        │   │   ├── styles.css
        │   │   └── app.js
        │   └── Info.plist
        └── ToolApp.xcodeproj/
```

## 功能特性

- **计算器**: 支持基本数学运算
- **天气查询**: 获取指定城市的天气信息（模拟数据）
- **待办事项**: 添加、删除、标记完成待办
- **励志名言**: 随机展示励志名言

## 技术栈

- **后端**: Python 3 + FastAPI + Uvicorn
- **前端**: HTML5 + CSS3 + JavaScript (ES6+)
- **iOS**: Swift + WKWebView

## 环境要求

- Python 3.8+
- Xcode 14+
- iOS 15+（部署目标）

## 快速开始

### 1. 启动后端服务

```bash
cd backend
pip install -r requirements.txt
python main.py
```

后端服务将在 `http://localhost:8000` 启动。

### 2. 测试 API

启动后可以访问以下端点：

- `http://localhost:8000` - API 状态
- `http://localhost:8000/docs` - Swagger 文档
- `http://localhost:8000/api/time` - 当前时间
- `http://localhost:8000/api/quote` - 随机名言

### 3. 在浏览器中预览前端

```bash
cd frontend
python -m http.server 8080
```

访问 `http://localhost:8080` 查看效果。

### 4. 运行 iOS 应用

1. 打开 `ios/ToolApp/ToolApp.xcodeproj`
2. 选择目标设备或模拟器
3. 点击 Run 按钮

> **注意**: iOS 应用会加载本地网页，但 API 请求需要后端服务运行。确保后端服务正在运行。

## 部署上线

### 后端部署

#### 方法一：使用 Vercel

```bash
npm install -g vercel
cd backend
vercel deploy
```

#### 方法二：使用 Heroku

```bash
cd backend
heroku create your-app-name
git add .
git commit -m "deploy"
git push heroku main
```

#### 方法三：使用 Docker

```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
docker build -t toolapp-api .
docker run -p 8000:8000 toolapp-api
```

### 更新前端 API 地址

部署后端后，需要更新前端 `app.js` 中的 API_BASE：

```javascript
const API_BASE = 'https://your-api-domain.com';
```

然后重新复制到 iOS 项目的 `web/` 目录。

### iOS 应用提交

#### 1. 准备工作

- [注册 Apple Developer 账号](https://developer.apple.com/programs/)（99美元/年）
- 创建 App ID
- 创建 Distribution Certificate
- 创建 Provisioning Profile

#### 2. 配置项目

1. 打开 Xcode 项目
2. 在 Signing & Capabilities 中选择你的团队
3. 更新 Bundle Identifier（如 `com.yourcompany.ToolApp`）
4. 配置 App Icon 和 Launch Screen

#### 3. 构建归档

1. 选择 Generic iOS Device 或真实设备
2. 执行 Product → Archive
3. 在 Organizer 中选择归档文件
4. 点击 Distribute App

#### 4. 提交审核

1. 选择 App Store Connect
2. 选择上传到 App Store
3. 填写应用信息（名称、描述、截图等）
4. 提交审核

## API 接口文档

### 计算器

```
POST /api/calculate
Content-Type: application/json

{
    "expression": "1+2*3"
}

Response:
{
    "success": true,
    "result": 7
}
```

### 天气查询

```
GET /api/weather/{city}

Response:
{
    "success": true,
    "city": "Beijing",
    "temperature": 28,
    "condition": "Sunny",
    "humidity": 45
}
```

### 待办事项

```
GET /api/todos              - 获取所有待办
POST /api/todos             - 创建待办
PUT /api/todos/{id}         - 更新待办
DELETE /api/todos/{id}      - 删除待办
```

### 获取时间

```
GET /api/time

Response:
{
    "success": true,
    "time": "2024-01-01 12:00:00",
    "timestamp": 1704067200
}
```

### 励志名言

```
GET /api/quote

Response:
{
    "success": true,
    "data": {
        "quote": "The only way to do great work is to love what you do.",
        "author": "Steve Jobs"
    }
}
```

## 常见问题

### Q1: 后端服务无法启动

**原因**: 端口被占用或依赖未安装

**解决方法**:

```bash
# 检查端口占用
lsof -i :8000

# 安装依赖
pip install -r requirements.txt
```

### Q2: iOS 应用无法访问本地 API

**原因**: iOS 网络安全限制

**解决方法**:

在 `Info.plist` 中已添加 `NSAllowsArbitraryLoads`，确保后端服务运行在同一网络环境。

### Q3: 提交 App Store 被拒

**常见原因**:

1. 应用描述与功能不符
2. 使用了私有 API
3. UIWebView 已废弃（本项目使用 WKWebView）
4. 缺少隐私政策

**解决方法**:

- 确保应用功能完整
- 使用 WKWebView 替代 UIWebView
- 添加隐私政策页面

### Q4: WebView 加载本地文件失败

**原因**: 文件路径错误或未添加到项目

**解决方法**:

确保 `web/` 目录下的文件已添加到 Xcode 项目，并在 Build Phases 的 Copy Bundle Resources 中。

## 注意事项

1. **隐私信息**: 使用 `.env` 文件存储配置，不要提交到版本控制
2. **安全**: 生产环境应添加认证和授权机制
3. **性能**: 对于复杂应用，建议使用原生组件或混合框架
4. **更新**: 前端更新需要重新提交应用审核

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！