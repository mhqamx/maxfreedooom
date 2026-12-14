# Room Theme Implementation Plan

> 使用 superpowers:executing-plans 在当前目录执行；目录不是 Git 仓库，保留原文件备份。

**Goal:** 三页共用微缩房间开关并联动三维昼夜。
**Architecture:** theme.js 负责持久化、事件和 SVG 控件；theme.css 负责控件及浅色覆盖；scene-theme.js 负责 Three.js 插值。
**Tech Stack:** 原生 HTML、CSS、JavaScript、已有 Three.js。
**Spec:** ../specs/2026-11-13-room-theme-design.md

## Constraints
不新增依赖；保留现有下载、导航、天气和门户；默认夜间；存储失败不阻断；尊重减少动态效果。

## Review Focus
快速连续切换；存储不可用或非法值；跨页与浏览器返回；门户动画与亮度冲突；320px 宽度及键盘可用性。

## Tasks
- [x] 创建共享主题与开关，接入三页头部。验证点击、键盘、刷新与跨标签同步。
- [x] 编写三页浅色样式，覆盖下载模块，检查 1440/390/320px 布局和完整页面。
- [x] 创建三维昼夜插值，修正门户捕获亮度的时机。验证白天/夜间、雨量、暂停及 Esc 恢复。
- [x] 浏览器验证减少动态效果、快速点击、存储异常，检查错误与资源请求，保存预览截图和说明。
