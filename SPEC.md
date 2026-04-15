# 多平台封面适配工具 · SPEC

## 1. Concept & Vision

一款极简高效的多平台封面裁剪工具。创作者上传一张图，3秒内生成抖音/小红书/微博三个平台的适配尺寸。核心体验：**快、专业、无干扰**。视觉风格偏向专业工具感——深色背景突出图片预览，给人一种"这不是玩具，是正经生产力工具"的感觉。

## 2. Design Language

### 2.1 Aesthetic Direction
工具型深色界面，类似 Figma/Sketch 的专业感。图片预览区域留白充足，让上传的图片成为视觉焦点。

### 2.2 Color Palette
| Role | Hex | Usage |
|------|-----|-------|
| Background | `#0f0f0f` | 页面背景 |
| Surface | `#1a1a1a` | 卡片/面板 |
| Surface Hover | `#252525` | 交互反馈 |
| Border | `#333333` | 分割线/边框 |
| Primary | `#6366f1` | 主按钮/选中态（Indigo）|
| Primary Hover | `#818cf8` | 主按钮悬停 |
| Accent | `#22c55e` | 成功/下载（Green）|
| Text Primary | `#f5f5f5` | 主文字 |
| Text Secondary | `#888888` | 次要说明文字 |
| Platform Douyin | `#fe2c55` | 抖音标签色 |
| Platform Redbook | `#ff4757` | 小红书标签色 |
| Platform Weibo | `#ffc107` | 微博标签色 |

### 2.3 Typography
- **Primary Font**: `Inter` (Google Fonts) — 现代、专业、等宽数字好看
- **Fallback**: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **Scale**:
  - 主标题: 24px / 700
  - 副标题/平台名: 14px / 600
  - 正文/说明: 13px / 400
  - 尺寸标注: 12px / 500 (等宽数字用 `"SF Mono", "Cascadia Code", monospace`)

### 2.4 Spatial System
- 基础单位: 8px
- 卡片圆角: 12px
- 按钮圆角: 8px
- 间距节奏: 8 / 16 / 24 / 32 / 48px

### 2.5 Motion Philosophy
- 所有过渡: 200ms ease-out
- 预览图出现: scale 0.95→1 + opacity，250ms
- 按钮悬停: 背景色渐变 + 轻微上移 (-1px)
- 裁剪区域框: 虚线边框动画 dash-offset 滚动

### 2.6 Visual Assets
- **图标**: Lucide Icons (CDN) — 统一线性风格
- **装饰**: 无多余装饰，专注内容

## 3. Layout & Structure

### 3.1 页面结构
```
┌─────────────────────────────────────────────────────┐
│  Header: Logo + 标题 + 一句话说明                      │
├─────────────────────────────────────────────────────┤
│  Upload Area (拖拽上传区)                             │
│  ┌─────────────────────────────────────────────────┐ │
│  │  虚线边框 / 拖拽提示 / 点击上传                    │ │
│  └─────────────────────────────────────────────────┘ │
├───────────────────────┬─────────────────────────────┤
│  平台选择面板           │  预览区域                    │
│  ┌─────────────────┐  │  ┌─────────────────────────┐ │
│  │ ☑ 抖音  9:16   │  │  │  裁剪预览（各平台尺寸）    │ │
│  │ ☑ 小红书 3:4   │  │  │                         │ │
│  │ ☑ 小红书 1:1   │  │  │                         │ │
│  │ ☑ 微博  16:9   │  │  └─────────────────────────┘ │
│  └─────────────────┘  │                             │
│                       │  ┌─────────────────────────┐ │
│  [开始裁剪] 按钮       │  │  原始图片信息            │ │
│                       │  └─────────────────────────┘ │
├───────────────────────┴─────────────────────────────┤
│  下载面板                                            │
│  [下载单张 ▾]  [打包下载 ZIP]                         │
├─────────────────────────────────────────────────────┤
│  Footer: 技术说明 / 无服务端 / 本地处理                │
└─────────────────────────────────────────────────────┘
```

### 3.2 响应式策略
- **≥1024px**: 双列布局（左侧控制面板 + 右侧预览）
- **<1024px**: 单列堆叠，预览区域可横向滚动

## 4. Features & Interactions

### 4.1 图片上传
- **方式**: 拖拽到上传区 / 点击选择文件
- **限制**: JPG/PNG，≤10MB
- **反馈**:
  - 拖入时边框变 Primary 色 + 虚线动画
  - 上传后显示缩略图，替换上传提示
  - 失败时 shake 动画 + 红色提示文字
- **错误处理**: 文件太大提示"图片需≤10MB"，格式不对提示"仅支持 JPG/PNG"

### 4.2 平台选择
- **默认**: 全部选中
- **交互**: 点击复选框切换，可多选
- **至少选择1个**，否则"开始裁剪"按钮禁用

### 4.3 智能裁剪
- **裁剪策略**: 以图片中心为基准，按目标比例裁剪
- **流程**: 点击"开始裁剪" → 各预览区显示裁剪结果（250ms过渡）
- **裁剪框**: 预览区用虚线框标注裁剪区域，动画 dash-offset

### 4.4 预览
- **各平台预览**: 显示裁剪后的效果，按真实比例渲染
- **尺寸标注**: 显示实际像素数 (e.g. `1080 × 1920`)
- **微调**: 预留扩展，V1.0 暂不做

### 4.5 下载
- **单张下载**: 点击某个预览区的下载图标，下载该尺寸
- **打包下载**: 生成 ZIP，包含所有选中平台的尺寸，文件命名 `封面_平台_尺寸.png`
- **ZIP 生成中**: 按钮显示 loading 状态

### 4.6 空状态与边界
- 未上传图片时: 预览区显示占位符（灰色虚线框 + 提示文字）
- 未选择平台时: "开始裁剪"按钮禁用 + tooltip 提示
- 裁剪前: 下载按钮禁用

## 5. Component Inventory

### 5.1 UploadArea
| State | Appearance |
|-------|------------|
| Default | 虚线边框 `#333`，图标+提示文字居中 |
| Hover | 边框色变 Primary，背景微微亮 |
| Dragover | 边框 Primary 色，虚线动画，背景高亮 |
| Has Image | 显示缩略图，右上角有删除按钮 |
| Error | 红色边框，shake 动画，错误提示文字 |

### 5.2 PlatformCheckbox
| State | Appearance |
|-------|------------|
| Unchecked | 空白方框 + 平台名 + 尺寸 |
| Checked | Primary 色方框打勾 + 平台名 + 尺寸 |
| Disabled | 灰色，50% 透明度 |

### 5.3 PreviewCard
| State | Appearance |
|-------|------------|
| Empty | 灰色虚线框 + "等待裁剪..." |
| Loading | 骨架屏/loading 动画 |
| Ready | 裁剪后图片 + 平台标签 + 尺寸 + 下载图标 |
| Hover | 轻微阴影提升，显示下载图标 |

### 5.4 ActionButton (Primary)
| State | Appearance |
|-------|------------|
| Default | Primary 色背景，白色文字 |
| Hover | Primary Hover 色，上移 1px |
| Disabled | `#333` 背景，`#666` 文字，cursor: not-allowed |
| Loading | 文字替换为 spinner |

### 5.5 DownloadButton (Secondary/Accent)
| State | Appearance |
|-------|------------|
| Default | 透明背景 + Accent 色边框/文字 |
| Hover | Accent 色背景，文字变白 |
| Disabled | 灰色，禁用态 |
| Loading | spinner + "打包中..." |

## 6. Technical Approach

### 6.1 技术栈
- **前端**: 纯 HTML + CSS + JavaScript（无框架）
- **图片处理**: Canvas API（浏览器原生）
- **ZIP 生成**: JSZip（CDN 引入）
- **图标**: Lucide Icons（CDN）

### 6.2 核心算法
**crop.js**:
```javascript
// 计算裁剪坐标
function calculateCrop(srcWidth, srcHeight, targetRatio) {
  const srcRatio = srcWidth / srcHeight;
  let cropWidth, cropHeight;

  if (srcRatio > targetRatio) {
    // 图片更宽，以高度为基准裁宽度
    cropHeight = srcHeight;
    cropWidth = srcHeight * targetRatio;
  } else {
    // 图片更高，以宽度为基准裁高度
    cropWidth = srcWidth;
    cropHeight = srcWidth / targetRatio;
  }

  return {
    x: (srcWidth - cropWidth) / 2,
    y: (srcHeight - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight
  };
}
```

### 6.3 项目结构
```
cover-resizer/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   └── crop.js
└── assets/
    └── logo.svg (内联到HTML，用文字代替)
```

### 6.4 平台尺寸表
| 平台 | 比例 | 像素 |
|------|------|------|
| 抖音 | 9:16 | 1080×1920 |
| 小红书-A | 3:4 | 1080×1440 |
| 小红书-B | 1:1 | 1080×1080 |
| 微博 | 16:9 | 1080×608 |

### 6.5 浏览器兼容
- 现代浏览器（Chrome/Firefox/Safari/Edge 最近2个版本）
- 不支持 IE
