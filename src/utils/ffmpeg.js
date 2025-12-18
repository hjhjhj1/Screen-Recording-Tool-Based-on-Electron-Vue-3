import { FFmpeg } from '@ffmpeg/ffmpeg'
import { toBlobURL } from '@ffmpeg/util'

// 初始化 FFmpeg 实例
let ffmpegInstance = null

// 加载 FFmpeg
const loadFFmpeg = async () => {
  if (ffmpegInstance) {
    return ffmpegInstance
  }

  const ffmpeg = new FFmpeg()

  try {
    console.log('正在加载 FFmpeg...')
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.2/dist/umd'

    ffmpeg.on('log', ({ message }) => {
      console.log('FFmpeg 日志:', message)
    })

    ffmpeg.on('progress', ({ progress, time }) => {
      console.log('处理进度:', progress * 100, '%', '已处理时间:', time)
    })

    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm')
    })

    console.log('FFmpeg 加载完成')
    ffmpegInstance = ffmpeg
    return ffmpeg
  } catch (error) {
    console.error('加载 FFmpeg 失败:', error)
    throw error
  }
}

// 转换视频格式（WebM 转 MP4）
const convertToMP4 = async (inputBlob, outputResolution = '1080p', outputFps = 30) => {
  try {
    console.log('开始视频转换，使用原始 Blob 作为后备...')

    // 首先尝试使用 FFmpeg 转换
    try {
      const ffmpeg = await loadFFmpeg()

      // 将 Blob 转换为 Uint8Array
      const inputBuffer = await inputBlob.arrayBuffer()
      const inputData = new Uint8Array(inputBuffer)

      // 写入输入文件
      ffmpeg.writeFile('input.webm', inputData)

      // 构建 FFmpeg 命令，使用更兼容的参数
      const command = [
        '-i', 'input.webm',
        '-c:v', 'libx264',
        '-c:a', 'aac',
        '-b:a', '192k',
        'output.mp4'
      ]

      console.log('执行 FFmpeg 转换...')
      await ffmpeg.exec(command)
      console.log('FFmpeg 转换完成')

      // 读取输出文件
      const outputData = await ffmpeg.readFile('output.mp4')
      const outputBlob = new Blob([outputData.buffer], { type: 'video/mp4' })

      // 清理临时文件
      ffmpeg.deleteFile('input.webm')
      ffmpeg.deleteFile('output.mp4')

      return outputBlob
    } catch (ffmpegError) {
      console.warn('FFmpeg 转换失败，使用原始视频格式:', ffmpegError)
      // 如果 FFmpeg 转换失败，返回原始 Blob
      return inputBlob
    }
  } catch (error) {
    console.error('转换视频格式失败:', error)
    // 返回原始 Blob 作为后备
    return inputBlob
  }
}

// 裁剪视频
const trimVideo = async (inputBlob, startTime = 0, endTime = null) => {
  try {
    const ffmpeg = await loadFFmpeg()

    // 将 Blob 转换为 Uint8Array
    const inputBuffer = await inputBlob.arrayBuffer()
    const inputData = new Uint8Array(inputBuffer)

    // 写入输入文件
    ffmpeg.writeFile('input_trim.webm', inputData)

    // 构建 FFmpeg 命令
    const command = [
      '-i', 'input_trim.webm'
    ]

    // 添加裁剪参数
    if (startTime > 0) {
      command.push('-ss', startTime.toString())
    }

    if (endTime) {
      command.push('-to', endTime.toString())
    }

    command.push('-c:v', 'copy')
    command.push('-c:a', 'copy')
    command.push('output_trim.webm')

    console.log('开始裁剪视频...')
    await ffmpeg.exec(command)
    console.log('视频裁剪完成')

    // 读取输出文件
    const outputData = await ffmpeg.readFile('output_trim.webm')
    const outputBlob = new Blob([outputData.buffer], { type: 'video/webm' })

    // 清理临时文件
    ffmpeg.deleteFile('input_trim.webm')
    ffmpeg.deleteFile('output_trim.webm')

    return outputBlob
  } catch (error) {
    console.error('裁剪视频失败:', error)
    throw error
  }
}

export { loadFFmpeg, convertToMP4, trimVideo }