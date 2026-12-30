给你完善了一份可直接复制保存为 `README.md` 的文档，按你 GitHub 主页的「墨染全家桶」风格编写，包含功能说明、截图占位、安装方法、预设管理、接口说明和更新日志。

```markdown
# ComfyUI-Moran-Preset

★ 墨染文本预设：下拉筛选切换、一键保存、工作流自动回填的提示词预设管理插件 for ComfyUI。

![ComfyUI](https://img.shields.io/badge/ComfyUI-Custom%20Node-blue)
![JavaScript](https://img.shields.io/badge/Frontend-JavaScript-yellow)
![Python](https://img.shields.io/badge/Backend-Python-3776AB)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📸 界面预览

> 建议上传仓库时把预览图放到 `assets/preview.png`，再取消下面注释即可显示：

<!-- ![Moran Text Preset Preview](assets/preview.png) -->

- 下拉列表支持直接输入关键词筛选（如输入“汉服”“古风”快速定位）
- 支持海量古风 / 汉服 / 人像提示词预设随插件开箱携带
- 选中预设自动填入多行文本框，修改后可一键保存为新预设

---

## ✨ 功能特性

- **下拉筛选切换**：ComfyUI 原生下拉框 + `Filter list` 快速筛选预设
- **自动回填提示词**：切换 `select_preset` 时自动读取 `moran_presets.json` 并填入 `text_to_save`
- **一键保存新预设**：填写 `new_preset_name` 与提示词后，点击 `💾 一键保存为新预设` 即可写入本地并动态加入下拉列表
- **原子写入防损坏**：保存 JSON 时采用 `.tmp` 临时文件 + `os.replace`，避免写入中断导致预设库损坏
- **工作流加载自动同步**：打开已有工作流时，若预设文本框为空会自动补填对应内容
- **免额外依赖**：仅使用 ComfyUI 自带的 `aiohttp` 与 `server`，安装即用
- **开源预设库共享**：仓库自带 `moran_presets.json`，包含大量古风 / 汉服 / 人像预设，可直接使用或自行增删

---

## 📦 安装方法

### 方式一：Git Clone（推荐）

进入 ComfyUI 的 `custom_nodes` 目录：

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/moran-ai-889/ComfyUI-Moran-Preset.git
```

重启 ComfyUI 并刷新浏览器即可。

### 方式二：手动安装

1. 下载本仓库 ZIP 并解压到 `ComfyUI/custom_nodes/ComfyUI-Moran-Preset`
2. 重启 ComfyUI，刷新前端页面

> 无需执行 `pip install`，`requirements.txt` 中无额外第三方依赖。

---

## 🧩 节点说明

- **节点名称**：`墨染文本预设 (Moran Text Preset)`
- **节点 ID**：`MoranTextPreset`
- **分类**：`墨染/文本工具`
- **输出**：`TEXT` (`STRING`)

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `select_preset` | 下拉列表 | 选择已有预设，支持 `Filter list` 关键词筛选 |
| `new_preset_name` | STRING | 输入新预设名称，用于一键保存 |
| `text_to_save` | STRING (多行) | 当前提示词内容 / 要保存的新提示词 |

---

## 🛠 预设管理

预设保存在插件目录下的：

```text
ComfyUI-Moran-Preset/moran_presets.json
```

格式为：

```json
{
    "预设名称": "提示词内容",
    "汉服女孩": "1. 动作与神态：..."
}
```

- **前端保存**：填写新名称与文本，点击 `💾 一键保存为新预设`
- **手动编辑**：直接用文本编辑器修改 `moran_presets.json`，重启 ComfyUI 或刷新后生效
- **覆盖更新**：同名预设再次保存会覆盖旧内容
- **共享分发**：可直接把 `moran_presets.json` 发给别人或提交 PR

---

## 🔌 后端接口

插件注册了以下本地接口，前端 `web/moran_preset.js` 已内置调用：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/moran_preset/save` | 保存/覆盖预设，Body: `{ "name": "...", "text": "..." }` |
| `GET` | `/moran_preset/load?name=xxx` | 读取指定预设及全部预设 |
| `GET` | `/moran_preset/presets` | 获取全部预设列表 |

---

## 📁 目录结构

```text
ComfyUI-Moran-Preset/
├── .gitignore
├── LICENSE
├── README.md
├── requirements.txt
├── __init__.py              # 节点定义、接口路由、JSON 读写
├── moran_presets.json       # 预设数据文件（随仓库开源自带）
├── web/
│   └── moran_preset.js      # 前端交互：下拉回填、一键保存、动态更新
└── assets/                  # 可选：README 截图目录
    └── preview.png
```

---

## 📝 更新日志

### v1.0.0
- 初始发布 `MoranTextPreset` 墨染文本预设节点
- 支持下拉筛选、自动回填、一键保存新预设
- 新增 `/moran_preset/save`、`/moran_preset/load`、`/moran_preset/presets` 接口
- 保存 `moran_presets.json` 改为临时文件原子替换，防止写入损坏
- 保存新预设后自动移除「暂无预设」占位项，并同步更新下拉选项与画布状态
- 加载工作流时自动检测空文本框并回填当前预设内容
- 仓库自带开源预设库，覆盖汉服 / 古风 / 人像等常用提示词

---

## 👤 作者

**Moran** (`moran-ai-889`)

ComfyUI 插件开发者 | 专注于前端 UI 交互与 AI 视觉工作流优化 | 墨染全家桶作者

- GitHub: [moran-ai-889](https://github.com/moran-ai-889)
- 更多墨染插件：`ComfyUI-Moran-GroupDeck` / `ComfyUI-Moran-Compare` / `ComfyUI-Moran-LinkRouter` / `ComfyUI-SixDomain-Viewer` / `ComfyUI-Moran-Align` / `ComfyUI-Moran-ImageStrip`

---

## 📄 License

MIT License © 2026 Moran (`moran-ai-889`)
```

**小提示：**
- 如果想显示你刚发的那张节点截图，在仓库根目录新建 `assets` 文件夹，把截图改名 `preview.png` 放进去，然后把 README 里的 `<!-- ![Moran Text Preset Preview](assets/preview.png) -->` 注释去掉即可。
- 上传前记得 `git add assets/preview.png README.md`。