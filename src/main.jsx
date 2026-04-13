import { StrictMode } from 'react'
// 从 React 库里拿出 StrictMode 工具
// StrictMode 是一个开发辅助工具，帮你检查代码里有没有潜在问题
// 它只在开发时起作用，上线后自动消失，不影响性能

import { createRoot } from 'react-dom/client'
// 从 React DOM 库里拿出 createRoot 函数
// 这个函数的作用是"把 React 组件挂到 HTML 页面上"

import './index.css'
// 引入全局样式文件，就是你之前清空的那个
// 因为被清空了所以现在等于没有任何效果，但这行留着也没关系
// './'当前文件夹

import App from './App.jsx'
// 引入你写的 App 组件，就是包含日记、今日记录、计划表的那个核心文件

createRoot(document.getElementById('root')).render(
  // document.getElementById('root') —— 去 index.html 里找到那个 id="root" 的空盒子
  // createRoot() —— 告诉 React "这个盒子归你管了"
  // .render() —— 把下面的内容渲染（显示）到这个盒子里

  <StrictMode>
    <App />
    {/* 把你的 App 组件放进去，这就是用户看到的全部页面内容 */}
  </StrictMode>,
)