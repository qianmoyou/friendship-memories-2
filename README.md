# 友谊回忆卡片

一个优雅的友谊回忆展示应用，支持添加、编辑、删除回忆卡片，更换背景，以及导入/导出数据。

## 功能特性

- ✅ 回忆卡片展示（拖拽切换）
- ✅ 添加/编辑/删除回忆
- ✅ 自动生成标题和描述
- ✅ 图片上传和URL支持
- ✅ 背景更换功能
- ✅ 本地存储数据
- ✅ 导入/导出数据

## 技术栈

- React 19.0.0
- TypeScript
- Tailwind CSS
- Motion (动画)
- Vite (构建工具)

## 快速开始

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

## 部署

### Netlify 部署
1. 推送代码到 GitHub
2. 在 Netlify 上导入仓库
3. 配置构建命令: `npm run build`
4. 配置发布目录: `dist`
5. 点击部署

## 本地存储

- 回忆数据: `friendship-memories-data`
- 背景设置: `friendship-memories-background`
- 自定义背景: `friendship-memories-custom-background`

## 项目结构

```
friendship-memories/
├── src/
│   ├── App.tsx          # 主应用组件
│   ├── index.css        # 全局样式
│   └── main.tsx         # 应用入口
├── public/              # 静态资源
├── .gitignore          # Git 忽略配置
├── index.html          # HTML 入口
├── package.json        # 项目配置
├── tsconfig.json       # TypeScript 配置
├── vite.config.ts      # Vite 构建配置
└── README.md           # 项目说明
```

## 功能说明

### 1. 添加回忆
- 点击右上角的展开按钮
- 点击「添加回忆」按钮
- 填写标题和描述
- 可选：输入图片URL或上传本地图片
- 点击「添加」按钮保存

### 2. 编辑回忆
- 点击卡片右下角的编辑图标
- 修改内容
- 点击「保存」按钮更新

### 3. 删除回忆
- 点击卡片右下角的删除图标
- 卡片会直接删除

### 4. 切换回忆
- 向上或向下拖拽卡片
- 卡片会自动切换到下一张或上一张

### 5. 更换背景
- 点击右上角的展开按钮
- 点击「更换背景」按钮
- 选择预设背景或上传自定义背景

### 6. 导入/导出数据
- 点击右上角的展开按钮
- 点击「设置」按钮
- 点击「导出数据」下载 JSON 文件
- 点击「导入数据」选择 JSON 文件上传

## 浏览器支持

- Chrome
- Firefox
- Safari
- Edge

## 注意事项

- 所有数据存储在浏览器本地，不会上传到服务器
- 建议定期导出数据备份
- 自定义背景图片会以 base64 格式存储，可能会增加本地存储大小
