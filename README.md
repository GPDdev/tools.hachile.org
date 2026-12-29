# Hachile Tools

<div align="center"><img alt="部署：GitHub Pages" src="https://img.shields.io/badge/deploy-GitHub%20Pages-blue"> <img alt="许可证：MIT" src="https://img.shields.io/badge/license-MIT-green"> <img alt="语言：HTML、CSS 与 JavaScript" src="https://img.shields.io/badge/language-HTML%20%2F%20CSS%20%2F%20JS-orange"></div>

[打开 Hachile Tools](https://tools.hachile.org/)

- [收录内容](#收录内容)
- [个人收藏](#个人收藏)
- [本地预览](#本地预览)
- [目录维护](#目录维护)
- [许可证](#许可证)

## 收录内容

Hachile Tools 收录 107 个网站与项目，分为同济校园、社群与协作、编程与 AI、论文与科研、工程与仿真、办公与生活、地图与网络八个栏目。网页工具可以直接打开，本地软件和代码示例链接到 GitHub 仓库，使用方法见各项目说明。

站内搜索按名称、用途、关键词或网址实时筛选卡片。试试搜索“自习”“导师”或“车道线”。首页的 8 个快捷入口与所属栏目共用收藏，搜索和查看收藏时只显示一次。

移动鼠标时，箭头会拖出一小段星光，卡片边缘随指针亮起。点击页面会散开彩色星星，点击收藏星标时则是金色。触屏操作和搜索框输入不触发这些特效。系统开启“减少动态效果”或强制颜色模式时，网页保留系统光标。

## 个人收藏

点击工具右侧的星标可收藏或取消收藏。点击「我的收藏」只看选中的工具，仍可用搜索框筛选。未登录时仅保存在本机浏览器中。

选择「使用 UniGun 登录」，在 [UniGun Portal](https://unigun.hachile.org/) 允许授权后返回。本站可读取昵称、账号标识和工具收藏，不能访问待办或日历收藏。选择「导入本机收藏」才会把访客收藏合并到账号。点击「退出本站」取消本次授权，恢复显示本地收藏。

## 本地预览

网站使用静态 HTML、CSS 和原生 JavaScript，无需安装依赖或构建。在仓库根目录启动服务器：

```sh
python -m http.server 8000
```

然后打开 [本地预览](http://localhost:8000/)。

要测试统一登录，先按 [UniGun 开发说明](https://github.com/GPDdev/unigun.hachile.org#本地开发) 启动本地服务，再用端口 18791 运行本项目，访问 http://localhost:18791/ 。其他本地端口仅使用访客收藏。

## 目录维护

| 文件 | 用途 |
| --- | --- |
| `index.html` | 栏目、链接卡片和站内搜索 |
| `style.css` | 导航、卡片、响应式布局及亮暗主题 |
| `comet.svg` | 鼠标指针图案 |
| `pointer-effects.js` | 绘制星光拖尾和点击效果，更新卡片高光位置 |
| `CNAME` | GitHub Pages 自定义域名 |

提交新资源时，在对应栏目添加卡片，提供网址和简短用途，并检查重复链接。可在卡片上用 `data-keywords` 补充别名和检索词。收藏以网址为标识，快捷入口须与栏目中的链接一致。新增栏目时，同步更新侧边栏和顶部导航。

## 许可证

本站代码与文档采用 [MIT 许可证](LICENSE)。外链内容遵循各站点和项目各自的许可证或使用条款。
