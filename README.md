# 曜金之夜 · H5 电子邀请函

欧为照明成立 19 周年暨新工业园乔迁盛典，黑金风格 H5 邀请函。

## 本地预览

```bash
cd /mnt/d/AI/电子邀请函
python3 -m http.server 8000
```

浏览器打开 `http://localhost:8000`。

- 预览时想跳过开启页：`http://localhost:8000/?preview=1`
- 直接定位某一屏：`http://localhost:8000/?preview=1#agenda`（可用 `#invitation`、`#agenda`、`#venue`、`#rsvp`）

## 文件结构

```
index.html          页面结构与全部文案
css/style.css       视觉样式、逐屏动画、响应式
js/main.js          开启页、倒计时、星尘、音乐、回执、复制/分享
assets/favicon.svg  站点图标
```

## 常用修改

| 想改什么 | 位置 |
| --- | --- |
| 封面大标题、副标题 | `index.html` 中 `.cover-title`、`.cover-sub` |
| 活动时间 | `.cover-date`，以及倒计时的 `data-target="2027-01-17T18:00:00+08:00"` |
| 邀请正文 | `.letter` 内的段落 |
| 活动流程 | `.agenda-list` |
| 地点、入场说明 | `.venue-address`、`.venue-note` |
| 复制地址的内容 | `#copyAddr` 上的 `data-copy` |
| 联系人、电话 | `.contact`（同时修改 `tel:` 链接） |
| 回执截止日期 | `.form-tip` |
| 页面背景图 | `assets/owbg.jpg`（`body` 背景） |
| 内容卡片背景色 | `css/style.css` 中 `.stage`、`.letter`、`.venue-card`、`.rsvp-form`、`.success`（当前为 `#282A70` / `#f8f4ec`） |
| 开屏/页脚 Logo | `assets/ow.png`（`index.html` 中开屏、封面、页脚的图片） |

## 功能说明

- 逐屏滚动 + 文字浮现，右侧菱形为篇章指示点，可点击跳转。
- 封面倒计时实时计算；活动结束后自动显示「盛典已启幕」。
- 背景音乐由 Web Audio 实时生成，不依赖音频文件，可随时开关。
- 回执表单校验姓名与手机号，成功后将数据保存在浏览器 `localStorage`（键名 `ouwei-19th-rsvp`），刷新不会丢失。
- 「复制地址」「分享此邀请」优先使用系统剪贴板 / 系统分享；本地 `file://` 打开时自动降级。

## 上线前需要知道

1. **回执目前只存在浏览器本地**，主办方无法在后台看到。正式收集名单需要接一个接口：在 `js/main.js` 的提交成功逻辑前，把 `data` POST 到你的表单服务（如金数据、腾讯问卷、自建 API）。
2. Google Fonts 已改为异步加载，网络受限时会直接使用系统宋体，不会阻塞首屏。若追求完全一致的字形，可把字体文件下载到本地并改成 `@font-face`。
3. 部署到任意静态托管即可（Vercel / Netlify / GitHub Pages / 对象存储 + CDN）。使用 HTTPS 后，剪贴板与系统分享体验最佳。
4. 导航按钮已按要求移除，仅保留地点说明与「复制地址」。

## 配色

- 底色：`#070605` / `#0a0806`
- 金色：`#f8ecc6` → `#d9b45b` → `#a97c2e`
- 正文字：`#d6cdba`，弱化文字：`#9c9280`
