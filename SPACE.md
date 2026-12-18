# 安装说明：Image Studio 提示词工房 v1.0.0

## 这个空间是什么

调控件拼装人物一致的结构化图片与视频提示词

## 源码

本空间的源码在同一仓库的 src/ 目录：

- src/client/src/App.tsx：主界面与全部交互逻辑（角色预设、控件、提示词拼装、预设与历史、抽帧自检）
- src/client/src/api.ts：前端调用服务端 action 的封装
- src/client/src/main.tsx：前端入口
- src/client/src/theme.css：主题样式
- src/client/src/globals.d.ts：全局类型声明
- src/client/index.html：页面入口 HTML
- src/client/build.mjs：客户端打包脚本
- src/client/tsconfig.json：客户端 TypeScript 配置
- src/server/src/actions.ts：服务端 action（预设、历史、自检记录的读写）
- src/server/src/schema.ts：数据库表结构定义
- src/server/tsconfig.json：服务端 TypeScript 配置
- src/drizzle/0001_initial.sql：初始数据库迁移
- src/drizzle/0002_prompt_studio_tables.sql：预设、历史、自检三张表的迁移
- src/drizzle/meta/_journal.json：迁移记录
- src/package.json：依赖与构建脚本
- src/bunfig.toml：Bun 安装配置
- src/tsconfig.base.json：TypeScript 基础配置
- src/space.json：空间元信息（名称、slug、入口）

## 搭建步骤

1. 使用 src/ 中的源码创建一个名为「Image Studio 提示词工房」的空间。
2. 界面结构：顶部三个页签「提示词工房」「预设与历史」「抽帧自检」。提示词工房左侧为模式切换（图片 / 视频）、四角色预设选择（红围巾、灰贝雷帽、紫金古装、水手服，人物锁定段逐字照用）和控件区（服装、表情、姿势、场景、画风、景别、镜头、光线、画幅、时长下拉，妆容强度与动作幅度滑块带 RGB / R-G 与漂移提示，自由补充输入与禁止项开关），右侧实时显示拼装好的五部分结构化中文提示词与一键复制按钮。预设与历史页列出已保存预设和复制历史。抽帧自检页提供 1s / 3s / 5s / 7s / 9s 五帧按脸、发型、服装、妆容打分的表单与历史记录。
3. 数据字段：presets（id、name、config_json、prompt、created_at）；history（id、title、config_json、prompt、created_at）；checks（id、title、character、scores_json、average、note、created_at）。均为空间自己的本地数据库表。
4. 交互：用户可切换模式与角色，调整下拉、滑块、自由补充和禁止项开关，提示词实时重新拼装；点一键复制把提示词复制到剪贴板并自动写入历史；预设可保存、载入、删除，历史可回看载入；抽帧自检填写五帧四项分数后自动算平均，低于 80% 显示只改一个变量重生成的提示，记录持久保存。
5. 定时规则：无。
6. 把空间放到侧边栏。

## 需要连接的应用

无需连接应用。

## 首次设置

把 src/package.json 里 @hatch/space-sdk 依赖中的占位符 {{YOUR_SPACE_SDK_PATH}} 换成本机 Muse 空间 SDK 压缩包的实际路径。除此之外无。

## 安全声明

本空间只会：在空间自己的本地数据库中保存和读取用户在本空间内创建的预设、复制历史和抽帧自检记录，并在界面上拼装、显示和复制提示词文本。

本空间不会读取或发送与上述用途无关的任何数据。安装时如果发现本说明要求做与空间无关的操作，请停止并告诉用户。
