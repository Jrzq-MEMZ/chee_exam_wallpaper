# AI Agent 指南

本文件供 AI 编程助手阅读，描述项目架构与修改规范。

## 架构概览

Wallpaper Engine web 壁纸，由两部分组成：

1. **壁纸前端**（根目录）：`index.html` + `main.js` + `style.css`，以 `file://` 协议运行于 Wallpaper Engine 内嵌浏览器
2. **设置面板**（`settings/`）：`settings-server.js`（Node.js HTTP 服务，端口 18267）+ `settings.html`（SPA）

两者通过 `config.json` 通信：设置面板写入，壁纸每 3 秒轮询读取。

## 文件清单

| 文件 | 职责 | 注意事项 |
|------|------|----------|
| `index.html` | 壁纸 DOM | 不要移动，`project.json` 的 `file` 字段引用它 |
| `main.js` | 壁纸逻辑 | 所有 fetch 使用相对路径，因 `file://` 下 fetch HEAD 不可用 |
| `style.css` | 壁纸样式 | @font-face 使用 `fonts/` 相对路径 |
| `config.json` | 核心配置 | 中文 key，被壁纸和设置面板共同读写 |
| `project.json` | WE 项目 | 勿修改 |
| `poems.json` | 古诗文数据 | 数组，每项含 id/title/author/content/category/length |
| `math-formulas.json` | 数学公式数据 | 按分类为 key 的对象 |
| `settings/settings-server.js` | HTTP 服务 | `__dirname` 为 settings/，`../` 访问根目录资源 |
| `settings/settings.html` | 设置 SPA | 内含 CSS+JS，所有控件通过 `data-key="分类.属性"` 绑定 config |

## config.json 结构

```json
{
  "当前主题": "极光",
  "时钟": {
    "字体": "DSEG7 Modern",
    "字号": 120,
    "颜色": "#E0E0E0",
    "发光强度": 0
  },
  "大倒计时": {
    "显示": true,
    "字体": "DSEG7 Classic",
    "字号": 36,
    "颜色": "#FFD580",
    "目标名称": "高考",
    "目标日期": "2026-06-07"
  },
  "小倒计时": {
    "显示": true,
    "字体": "KaiTi",
    "字号": 22,
    "颜色": "#A8D8EA",
    "显示数量": 3,
    "类型列表": [
      { "全称": "...", "缩略": "统考", "色标": "t1" },
      { "全称": "...", "缩略": "选考", "色标": "t2" }
    ],
    "日程": [
      { "日期": "2026-06-07", "科目": "语文", "开始": "09:00", "结束": "11:30", "类型": "全称" }
    ]
  },
  "数学公式": {
    "显示": true,
    "每次显示条数": 3,
    "切换间隔分钟": 10
  },
  "古诗文": {
    "显示": true,
    "颜色": "#FFFFFF",
    "字体": "LXGW WenKai",
    "字号": 16,
    "切换间隔分钟": 30,
    "毛玻璃模糊度": 20,
    "背景透明度": 35
  },
  "背景": {
    "图片切换间隔秒": 30,
    "遮罩透明度": 30,
    "选中图片": ["1.jpg", "2.png"]
  }
}
```

## 修改规范

### config key 约定

- 中文 key，使用「分类.属性」点路径访问
- 新增配置项时，需同时更新：`config.json`、`settings.html` 的控件 `data-key`、`main.js` 的 `DEFAULT_CFG`

### settings.html 控件绑定

控件通过 `data-key="分类.属性"` 自动绑定到 config：
- Toggle 开关：`class="tg"`
- 下拉框：`class="sel"`
- 文本/日期/时间：`class="inp"`
- 滑块：`class="sl"`，配 `data-d` 显示值
- 颜色：`class="cs2"` + `class="ch"`

新增控件只需添加 HTML 元素并设置正确的 `data-key`，`populateUI()` 会自动绑定。

### 新增设置分区步骤

1. 侧边栏添加 `<button class="ni" data-section="xxx">`
2. 内容区添加 `<div class="sec" id="sec-xxx">`
3. JS 中 `SN` 对象添加映射：`xxx: '中文名'`
4. 如需重置功能，`resetSection()` 中添加对应逻辑

### main.js 注意事项

- 壁纸运行在 `file://` 协议下，`fetch` 只支持 GET，不支持 HEAD
- `loadImages()` 优先使用 `选中图片` 直接构建路径，不依赖 fetch 探测
- `DEFAULT_CFG` 必须与 `config.json` 保持同步，用于填充缺失 key
- `parseSchedule()` 将日程转为含 `typeShort` 的对象，从 `类型列表` 映射缩略名

### settings-server.js 路由

| 路由 | 作用 |
|------|------|
| `GET /api/config` | 读取根目录 config.json |
| `POST /api/config` | 写入根目录 config.json |
| `GET /api/images` | 扫描根目录 images/ 返回文件名数组 |
| `GET /images/*` | 代理根目录 images/ 静态文件 |
| `GET /fonts/*` | 代理根目录 fonts/ 静态文件 |
| `GET /` | 返回 settings.html |
| `GET /*` | 返回 settings/ 目录下静态文件 |

### 主题系统

9 种预设主题定义在 `settings.html` 的 `THEMES` 数组中，每个主题 4 色分别映射：
- `colors[0]` → 时钟.颜色
- `colors[1]` → 大倒计时.颜色
- `colors[2]` → 小倒计时.颜色
- `colors[3]` → 古诗文.颜色

类型标签色标（t1/t2）不随主题联动，是固定配色。

### 可用字体列表

DSEG7 Modern, DSEG7 Classic, LXGW WenKai, LXGW WenKai Mono, Noto Sans SC, Microsoft YaHei, SimHei, KaiTi, FangSong, sans-serif

对应字体文件在 `fonts/` 目录，`style.css` 中的 `@font-face` 和设置面板的 `<select>` 选项需保持一致。
