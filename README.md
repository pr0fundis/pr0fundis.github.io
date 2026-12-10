# 深处花房

中文个人作品集，可直接打开 index.html，也可部署为静态网站。

首页人物保持原来的视线，自然眨眼。花谱里的三件作品分别对应鸢尾、虞美人和白玉兰，打开作品后可以轻点画面种花、观看项目片段或查看操作流程。刺绣间自动播放针法，可以暂停。在桌面宽屏上，向下滚动会横向展开绣样，到卷尾后进入下一章。也可以拖动、在触屏上滑动或用按钮翻页。

页面结构在 index.html 中。garden/site.js 控制作品与眨眼，garden/folio.css 定义作品内页的换幕、折页和收合效果，garden/flower-turn.js 将选中的绣花带进作品，并沿原路送回，garden/embroidery.js 绘制针脚，garden/chapters.js 控制横向翻布与绣样册。开启系统的减少动态效果设置后会直接显示完整绣样。

原网站保存在 Git 分支 archive/before-flower-garden-20261210。
