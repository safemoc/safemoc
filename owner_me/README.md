# safemoc · 个人网站
本地开发，React + TypeScript + Vite，无部署、无远端自动推送。
```sh
npm install
npm run dev
npm test
npm run build
```
## 工程结构
- src/components：首屏、个人作品、个人项目、个人记录、页脚
- src/lib/heroTimeline.ts：确定性 30 FPS 滚动时间轴
- src/data：内容数据
- src/styles：原生 CSS
- assets/images：确认的黄昏、蓝调原图与延展合成场景
- assets/source：生成的场景延展与角色半身原画
- assets/character：完整半身动作原画
- scripts/prepare_scene.py：离线对齐和合成背景延展，准备完整人物原画（Pillow）
滚动分四段：左入→中间；背景横移 0.5 屏同时黄昏变蓝调；背景停住、人物右出；场景退出。
画面不按时间自动播放，停止滚动即停在当前帧。场景高度不超半屏。首屏下方为个人名字和变迁简介；作品和项目双栏结束时人物刚好离开，下一部分「我还有话说」到达顶部时场景完全退出。
当前人物是完整半身原画序列，时间轴按 30 FPS 计算；并非视频生成模型出片，独立云海船鸟真实动态仍需后续专门素材和验收。
