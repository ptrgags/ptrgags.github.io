export enum WavAudioFormat {
  PCM_INTEGER = 1,
  FLOAT = 3,
}

export interface WavHeader {
  audio_format: WavAudioFormat
  channel_count: number
  sample_rate: number
  bits_per_sample: number
}

export class WavFile {
  header: WavHeader
  samples: Float32Array
  constructor(header: WavHeader, samples: Float32Array) {
    this.header = header
    this.samples = samples
  }

  get bytes_per_sec(): number {
    return this.header.sample_rate * this.bytes_per_block
  }

  get bytes_per_block(): number {
    return (this.header.channel_count * this.header.bits_per_sample) / 8
  }
}
