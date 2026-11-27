# 梯度的高斯工坊

## 课堂公开链接

**直接游玩：https://gradient-gaussian-workshop.appealingmonad9.chatgpt.site**

已开放公开访问，教授和学生无需登录 ChatGPT 或 GitHub。默认英文，顶部可切换葡萄牙文和中文。已经以未登录浏览器验证三语言和五关完整流程。

GitHub Pages 发布包：`../gradient-3dgs-workshop-github.zip`。解压后的文件可上传至公开 GitHub 仓库；具体步骤见包内的 `发布到GitHub说明.md`。当前 GitHub 仓库尚未创建，公开课堂链接由 Sites 托管。

## 在笔记本上直接玩

下载新版离线包并解压，双击里面的 **`开始游戏.html`** 即可在浏览器中开始。不需要 Python、终端或网络。界面顶部可切换英文、葡萄牙文和中文。

旧源码包的 `dist/index.html` 使用浏览器模块，直接双击会被浏览器的本地文件安全规则阻止：页面能显示，但所有按钮都不工作。旧包需要按下文启动 HTTP 服务器；新版单文件离线包已经消除了这个启动要求。

## 从源码运行

中文 3DGS 互动教学原型。构建与运行不需要 npm 安装；Three.js 与许可证已包含在 `dist/vendor/`。

```bash
python3 -m http.server 4173 --directory dist
```

打开 http://localhost:4173。需要支持 WebGL 的现代浏览器。

## 已实现

- 三维蓝图机械台：已完成的模块亮起，对应齿轮恢复运转。
- SVG 动画小熊猫「梯度」、中文叙事与随交互变化的提示。
- 五类属性实验：单位四元数、正尺度、中心、一阶球谐颜色示例、不透明度。
- 协方差装配：拖拽或点击 q、s 零件；针对 μ、SH、o 提供解释。
- W 双屏实验：固定相机、固定高斯、固定真实影像；预测叠加由候选正交坐标变换计算。通过中心误差和三个方向的角误差共同判定成功。
- Jacobian 实验：填写六个偏导；用实际 `J Σ Jᵀ` 计算二维椭圆，改变焦距和深度实时观察。三维对象也随深度改变位置。
- Alpha 合成：固定 RGB、有效 α 与背景；拖拽交换顺序，支持键盘可操作的前移/后移按钮。目标顺序为绿、红、蓝，六种排列的颜色互不相同。
- 五张蓝图的本地完成进度、单关重置、公式手册、移动端布局。

## 数学约定与教学简化

相机坐标采用 x 右、y 上、z 前，因此为左手相机系。矩阵 R 的行是世界中的 right、up、forward，R 是正交换基矩阵；Three.js 内部 z 向后，渲染边界做了转换。高斯自身的 `R_q` 则是四元数对应的右手旋转矩阵，两者用途不同。

W 关卡固定相机中心 C，只让学生校准方向。Jacobian 是在中心处的局部近似，非有限高斯的精确透视投影。SH 只用一阶方向项演示；可视三维高斯采用粒子和等值轮廓，属于教学可视化，不是完整的生产级 3DGS 渲染器。Alpha 关卡观察同一个像素，以有效 α 代替整颗球的统一遮挡；包含剩余背景项，并对目标和当前结果使用相同的显示映射。

## 检查

```bash
node --check dist/app.js
node --check dist/scene.js
node test-math.mjs
```

数学检查覆盖正交坐标基、协方差对称性与迹、投影偏导的有限差分、六种混色的唯一性。

参考：Kerbl et al., [3D Gaussian Splatting for Real-Time Radiance Field Rendering](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/), 2023。

## 三语言版本

页头可随时切换 **English / Português / 中文**。首次默认英文，葡萄牙文为巴西葡语（`pt-BR`），简体中文为 `zh-CN`。语言偏好单独保存在本地；切换语言保留当前关卡、属性值、相机方向、Jacobian 输入、球的排序及已完成的修复。

本地化覆盖界面、对话、实时提示、公式手册、无障碍标签及三维机械台的蓝图纹理。数学表达式、数值、相机和混色计算保持一致。新增文案统一维护在 `dist/messages.js`，其中 `{0}` 等占位符保留动态值。

```bash
node tests/test-i18n.mjs
# 可选浏览器验证，需要 Playwright 和已启动的本地服务器：
python tests/test-browser-i18n.py
```

## 导出双击即可玩的离线包

只需要 Node.js，无需安装构建依赖：

```bash
node scripts/export-offline.cjs ../gradient-3dgs-workshop-offline.html
# 浏览器回归：禁用网络，用 file:// 打开真实导出文件，验证五关和三语言按钮
python tests/test-offline.py ../gradient-3dgs-workshop-offline.html
```

导出文件内置 Three.js、所有脚本、样式和译文。它不再通过 `file://` 加载外部 JavaScript 模块，因此可以直接在笔记本浏览器打开。原来的 HTTP 服务器运行方式仍适用于开发。
