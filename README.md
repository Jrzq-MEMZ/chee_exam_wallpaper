# 高考倒计时壁纸

Wallpaper Engine web 壁纸，实时显示时钟、考试倒计时、古诗文与数学公式。

## 快速开始

### 在 Wallpaper Engine 中使用

1. 打开 Wallpaper Engine
2. 左下角点击 **"从文件添加壁纸"**
3. 选择本文件夹
4. 壁纸加载后即可使用

### 打开设置面板

双击 `启动设置.bat`，浏览器自动打开设置页面（http://localhost:18267）。

首次使用需安装 Node.js（二选一）：
- 安装到系统：https://nodejs.org/zh-cn
- 便携方式：下载 Windows .zip，将所有文件解压到 `node/` 文件夹

修改保存后壁纸 3 秒内自动刷新。

## 添加背景图片

将图片放入 `images/` 文件夹，支持 jpg/png/gif/webp/bmp。

在设置面板的「背景」分区勾选要轮播的图片，只有被选中的才会显示。也可直接编辑 `config.json` 的 `背景.选中图片` 数组。

## 拖动组件

鼠标拖拽时钟、倒计时、诗文卡片即可调整位置，自动保存。

## 项目结构

```
├── index.html            壁纸主页（WE 加载入口）
├── main.js               壁纸核心逻辑
├── style.css             壁纸样式
├── config.json           配置文件
├── project.json          Wallpaper Engine 项目文件
├── poems.json            古诗文数据
├── math-formulas.json    数学公式数据
├── fonts/                字体文件
├── images/               背景图片
├── settings/             设置面板
│   ├── settings.html
│   └── settings-server.js
├── node/                 便携 Node.js（需自行放入）
└── 启动设置.bat           设置面板启动入口
```

## 设置面板功能

| 分区 | 功能 |
|------|------|
| 时钟 | 字体、字号、颜色、发光强度 |
| 大倒计时 | 显示开关、字体、字号、颜色、目标名称与日期 |
| 小倒计时 | 显示开关、字体、字号、颜色、显示数量、科目类型管理、考试日程编辑 |
| 古诗文 | 显示开关、颜色、字体、字号、切换间隔、毛玻璃模糊度、背景透明度 |
| 数学公式 | 显示开关、每次显示条数、切换间隔 |
| 背景 | 图片选择轮播、切换间隔、遮罩透明度 |
| 主题 | 9 种预设主题一键换色（极光/落日/深海/薄荷/樱花/暗夜/烈焰/星河/竹林） |

## 可用字体

| 字体 | 风格 |
|------|------|
| DSEG7 Modern | 数码管现代 |
| DSEG7 Classic | 数码管经典 |
| LXGW WenKai | 霞鹜文楷 |
| LXGW WenKai Mono | 霞鹜文楷等宽 |
| Noto Sans SC | 思源黑体 |
| Microsoft YaHei | 微软雅黑 |
| SimHei | 黑体 |
| KaiTi | 楷体 |
| FangSong | 仿宋 |
| sans-serif | 系统默认 |

## AI agent

本项目借助了**glm5.1**模型，前后使用了**openclaw**和**opencode**作为代理工具。  
本项目中放置了**AGENTS.md**，帮助AI agent更好理解本项目结构和实现方式。  
如果需要进行创造性的开发，可将其删除。


# 许可证

本项目中由作者自行编写的代码采用 MIT License，详见 `LICENSE`。

含 Node.js 的版本中包含 Node.js 官方发行包。Node.js 及其包含的第三方组件适用其各自的许可证，相关许可证文本请见 Node.js 官方包内自带的许可证文件，以及本仓库中的 `THIRD_PARTY_NOTICES.md`。
