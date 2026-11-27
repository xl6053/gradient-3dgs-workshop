# 把游戏发布成一条课堂链接

这是已经准备好的 GitHub Pages 静态网站。发布后，把 GitHub 给出的正式网址发给教授或学生即可，访问者无需安装软件。

## 1. 新建公开仓库

登录你的 GitHub 账号，打开 https://github.com/new 。

- Repository name：可以填 `gradient-3dgs-workshop`。
- Visibility：选择 **Public**。
- 创建仓库。

## 2. 上传文件

先解压发布包，打开里面的 `gradient-3dgs-workshop` 文件夹。

在 GitHub 仓库页面选择 **Add file → Upload files**，把该文件夹里面的内容上传并提交。

检查仓库首页：应能直接看到 **`index.html`**，而不是只有一个压缩包或外面套着另一层文件夹。源码 `dist`、`scripts`、`tests` 和说明文件也可以一并上传。

## 3. 开启网页

打开仓库的 **Settings → Pages**：

- Source：**Deploy from a branch**。
- Branch：**main**。
- Folder：**/(root)**。
- 点击 **Save**。

等待 GitHub 完成部署，点击页面显示的 **Visit site**。网址通常形如：

```text
https://你的GitHub用户名.github.io/gradient-3dgs-workshop/
```

上面只是格式示例，实际应复制 GitHub 页面给出的链接。打开浏览器无痕窗口检查一次，再把该链接发给全班。

## 课堂使用

- 默认英文，顶部可切换 Português / 中文。
- 点击绿色 **Let’s repair it** 开始。
- 学习进度保存在每位学生自己的浏览器中。
- 无网络时，解压发布包，双击最外层的 **index.html** 即可玩。

## 修改后更新

源码在 `dist/`。修改后，在发布包目录运行：

```bash
node scripts/export-offline.cjs index.html
```

再上传更新后的文件。发布所用的最外层 `index.html` 必须同步更新。

官方说明：https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
