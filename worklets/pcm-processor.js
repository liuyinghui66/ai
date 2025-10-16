// public/worklets/pcm-processor.js
class PCMProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufferSize = 1024; // 每次发送的数据量
    this.buffer = new Float32Array(this.bufferSize);
    this.writeIndex = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0]; // 获取第一个输入通道
    if (!input || !input[0]) return true;

    const channelData = input[0]; // 单声道数据

    for (let i = 0; i < channelData.length; i++) {
      this.buffer[this.writeIndex++] = channelData[i];

      // 缓冲满时发送
      if (this.writeIndex >= this.bufferSize) {
        // 转为 Int16 PCM
        const pcmBuffer = new ArrayBuffer(this.bufferSize * 2);
        const view = new DataView(pcmBuffer);
        for (let j = 0; j < this.bufferSize; j++) {
          const sample = Math.max(-1, Math.min(1, this.buffer[j]));
          const int16 = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
          view.setInt16(j * 2, int16, true); // little-endian
        }

        // 发送到主线程
        this.port.postMessage(pcmBuffer, [pcmBuffer]);

        this.writeIndex = 0;
      }
    }

    return true; // 继续运行
  }
}

registerProcessor('pcm-processor', PCMProcessor);