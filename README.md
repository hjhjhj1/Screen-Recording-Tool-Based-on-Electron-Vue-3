开发基于 Electron + Vue 3 的屏幕录制工具
技术
Vue 3.4+ <script setup> + Composition API
Electron 27 + Vite 5（用 vite-plugin-electron 简化配置）
录制用 getUserMedia 捕获屏幕流，MediaRecorder 编码
视频处理用 FFmpeg.wasm（浏览器端合成）
样式 Tailwind CSS
功能
启动页面：选择录制区域（全屏、矩形选区、应用窗口）
录制控制：开始、暂停、停止，显示已录制时长
音频控制：系统声音、麦克风开关，实时音量条预览
录制时隐藏主窗口，系统托盘显示状态与迷你控制菜单
停止后弹出预览窗口，可回放、裁剪（仅时间轴）
导出：选择分辨率（1080p/720p）、帧率（30/60），生成 MP4 保存到下载文件夹
