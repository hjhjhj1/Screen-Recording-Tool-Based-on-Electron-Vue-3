<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
    <div class="max-w-4xl mx-auto">
      <!-- 标题 -->
      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-gray-800 mb-2">屏幕录制工具</h1>
        <p class="text-gray-600">基于 Electron + Vue 3 构建</p>
      </div>

      <!-- 录制区域选择 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4 text-gray-800">选择录制区域</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            @click="selectRecordingArea('fullscreen')"
            class="p-4 border-2 rounded-lg hover:border-blue-500 transition-all"
            :class="selectedRecordingArea === 'fullscreen' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'"
          >
            <div class="text-center">
              <div class="text-2xl mb-2">🖥️</div>
              <div class="font-medium">全屏录制</div>
            </div>
          </button>
          <button
            @click="selectRecordingArea('rectangle')"
            class="p-4 border-2 rounded-lg hover:border-blue-500 transition-all"
            :class="selectedRecordingArea === 'rectangle' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'"
          >
            <div class="text-center">
              <div class="text-2xl mb-2">📐</div>
              <div class="font-medium">矩形选区</div>
            </div>
          </button>
          <button
            @click="selectRecordingArea('window')"
            class="p-4 border-2 rounded-lg hover:border-blue-500 transition-all"
            :class="selectedRecordingArea === 'window' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'"
          >
            <div class="text-center">
              <div class="text-2xl mb-2">🪟</div>
              <div class="font-medium">应用窗口</div>
            </div>
          </button>
        </div>
      </div>

      <!-- 录制控制 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4 text-gray-800">录制控制</h2>
        <div class="flex flex-wrap gap-4 items-center justify-center">
          <button
            @click="startRecording"
            :disabled="isRecording"
            class="btn btn-primary"
          >
            开始录制
          </button>
          <button
            @click="pauseRecording"
            :disabled="!isRecording || isPaused"
            class="btn btn-secondary"
          >
            暂停
          </button>
          <button
            @click="stopRecording"
            :disabled="!isRecording"
            class="btn btn-danger"
          >
            停止
          </button>
          <div class="text-lg font-medium text-gray-700">
            录制时长: {{ formatDuration(recordingDuration) }}
          </div>
        </div>
      </div>

      <!-- 音频控制 -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4 text-gray-800">音频控制</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex items-center justify-between p-4 border rounded-lg">
            <div class="flex items-center gap-2">
              <span class="text-xl">🔊</span>
              <span class="font-medium">系统声音</span>
            </div>
            <button
              @click="toggleSystemAudio"
              class="w-12 h-6 rounded-full relative transition-colors"
              :class="systemAudioEnabled ? 'bg-blue-500' : 'bg-gray-300'"
            >
              <div class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform"
                   :class="systemAudioEnabled ? 'translate-x-6' : ''"></div>
            </button>
          </div>
          <div class="flex items-center justify-between p-4 border rounded-lg">
            <div class="flex items-center gap-2">
              <span class="text-xl">🎤</span>
              <span class="font-medium">麦克风</span>
            </div>
            <button
              @click="toggleMicrophone"
              class="w-12 h-6 rounded-full relative transition-colors"
              :class="microphoneEnabled ? 'bg-blue-500' : 'bg-gray-300'"
            >
              <div class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform"
                   :class="microphoneEnabled ? 'translate-x-6' : ''"></div>
            </button>
          </div>
        </div>
      </div>

      <!-- 导出设置 -->
      <div class="bg-white rounded-xl shadow-lg p-6">
        <h2 class="text-xl font-semibold mb-4 text-gray-800">导出设置</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block font-medium mb-2 text-gray-700">分辨率</label>
            <select v-model="exportResolution" class="w-full p-2 border rounded-lg">
              <option value="1080p">1080p (1920x1080)</option>
              <option value="720p">720p (1280x720)</option>
            </select>
          </div>
          <div>
            <label class="block font-medium mb-2 text-gray-700">帧率</label>
            <select v-model="exportFps" class="w-full p-2 border rounded-lg">
              <option value="60">60 FPS</option>
              <option value="30">30 FPS</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { convertToMP4, trimVideo } from './utils/ffmpeg'

// 状态管理
const isRecording = ref(false)
const isPaused = ref(false)
const recordingDuration = ref(0)
const selectedRecordingArea = ref(null)
const systemAudioEnabled = ref(true)
const microphoneEnabled = ref(false)
const exportResolution = ref('1080p')
const exportFps = ref('30')

// 录制相关变量
let mediaStream = null
let mediaRecorder = null
let recordedChunks = []
let durationTimer = null

// 格式化时长
const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 选择录制区域
const selectRecordingArea = (areaType) => {
  selectedRecordingArea.value = areaType
  console.log('选择录制区域:', areaType)
}

// 获取屏幕流
const getScreenStream = async () => {
  try {
    console.log('获取屏幕流，选择的区域类型:', selectedRecordingArea.value)

    // getDisplayMedia 会自动弹出选择对话框
    // 我们不需要在 constraints 中指定 mediaSource
    const constraints = {
      video: {
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        frameRate: { ideal: 60 }
      },
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 44100
      }
    }

    // 获取屏幕流
    // getDisplayMedia 会根据用户选择返回相应的流
    mediaStream = await navigator.mediaDevices.getDisplayMedia(constraints)

    console.log('成功获取屏幕流:', mediaStream)

    // 如果启用了麦克风，添加麦克风流
    if (microphoneEnabled.value) {
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      })
      const micTrack = micStream.getAudioTracks()[0]
      mediaStream.addTrack(micTrack)
    }

    return mediaStream
  } catch (error) {
    console.error('获取屏幕流失败:', error)
    throw error
  }
}

// 开始录制
const startRecording = async () => {
  try {
    console.log('开始录制')

    // 确保选择了录制区域
    if (!selectedRecordingArea.value) {
      alert('请先选择录制区域')
      return
    }

    // 获取屏幕流
    const stream = await getScreenStream()

    // 创建 MediaRecorder
    mediaRecorder = new MediaRecorder(stream)
    recordedChunks = []

    // 处理录制数据
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data)
      }
    }

    // 录制结束处理
    mediaRecorder.onstop = () => {
      console.log('录制结束')
      handleRecordingComplete()
    }

    // 开始录制
    mediaRecorder.start(1000) // 每1秒收集一次数据

    // 更新状态
    isRecording.value = true
    isPaused.value = false
    recordingDuration.value = 0

    // 启动时长定时器
    durationTimer = setInterval(() => {
      if (!isPaused.value) {
        recordingDuration.value++
      }
    }, 1000)

    // 隐藏主窗口（通过 Electron API）
    if (window.electronAPI) {
      window.electronAPI.hideMainWindow()
    }

  } catch (error) {
    console.error('开始录制失败:', error)
    isRecording.value = false
    alert('开始录制失败: ' + error.message)
  }
}

// 暂停录制
const pauseRecording = () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.pause()
    isPaused.value = true
    console.log('录制已暂停')
  } else if (mediaRecorder && mediaRecorder.state === 'paused') {
    mediaRecorder.resume()
    isPaused.value = false
    console.log('录制已恢复')
  }
}

// 停止录制
const stopRecording = () => {
  console.log('停止录制')

  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop()
  }

  // 停止所有媒体轨道
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop())
  }

  // 更新状态
  isRecording.value = false
  isPaused.value = false

  // 清除定时器
  if (durationTimer) {
    clearInterval(durationTimer)
    durationTimer = null
  }

  // 显示主窗口
  if (window.electronAPI) {
    window.electronAPI.showMainWindow()
  }
}

// 处理录制完成
const handleRecordingComplete = async () => {
  console.log('录制完成，处理数据...')

  // 创建录制的视频 Blob
  const blob = new Blob(recordedChunks, { type: 'video/webm' })

  try {
    // 转换为 MP4 格式
    console.log('开始转换视频格式...')
    const mp4Blob = await convertToMP4(blob, exportResolution.value, parseInt(exportFps.value))

    // 保存到文件
    await saveVideoToFile(mp4Blob)

    console.log('视频处理完成')
    alert('录制完成，视频已保存到下载文件夹')
  } catch (error) {
    console.error('处理录制完成失败:', error)
    alert('处理视频失败: ' + error.message)
  }

  // 重置录制数据
  recordedChunks = []
}

// 保存视频到文件
const saveVideoToFile = async (videoBlob) => {
  try {
    // 根据 Blob 类型确定文件扩展名
    const fileExtension = videoBlob.type === 'video/mp4' ? 'mp4' : 'webm'

    // 创建下载链接
    const url = URL.createObjectURL(videoBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `screen-recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.${fileExtension}`

    // 触发下载
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    // 清理 URL 对象
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('保存视频文件失败:', error)
    throw error
  }
}

// 切换系统声音
const toggleSystemAudio = () => {
  systemAudioEnabled.value = !systemAudioEnabled.value
  console.log('系统声音:', systemAudioEnabled.value)
}

// 切换麦克风
const toggleMicrophone = () => {
  microphoneEnabled.value = !microphoneEnabled.value
  console.log('麦克风:', microphoneEnabled.value)
}

// 清理资源
const cleanupResources = () => {
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop())
  }
  if (durationTimer) {
    clearInterval(durationTimer)
  }
}

// 组件卸载时清理
onUnmounted(() => {
  cleanupResources()
})
</script>
