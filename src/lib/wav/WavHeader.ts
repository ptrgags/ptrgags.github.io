export enum WavAudioFormat {
  PCM_INTEGER = 1,
  FLOAT = 3,
}

export interface WavHeaderOptions {
  audio_format: WavAudioFormat
  channel_count: number
  sample_rate: number
  bits_per_sample: number
}

export class WavHeader {
  audio_format: WavAudioFormat
  channel_count: number
  sample_rate: number
  /**
   * bit depth for a single sample. E.g. 16-bits for CD-quality audio
   */
  bits_per_sample: number
  /**
   * bits per sample but expressed in bytes
   */
  bytes_per_sample: number
  /**
   * A block contains a sample in each of the audio channels.
   */
  bytes_per_block: number
  /**
   * How many bytes are read every second including all channels
   */
  bytes_per_sec: number

  constructor(options: WavHeaderOptions) {
    this.audio_format = options.audio_format
    this.channel_count = options.channel_count
    this.sample_rate = options.sample_rate
    this.bits_per_sample = options.bits_per_sample

    // Derived values
    this.bytes_per_sample = this.bits_per_sample / 8
    this.bytes_per_block = this.channel_count * this.bytes_per_sample
    this.bytes_per_sec = this.sample_rate * this.bytes_per_block
  }

  static readonly CD_STEREO = new WavHeader({
    audio_format: WavAudioFormat.PCM_INTEGER,
    channel_count: 2,
    sample_rate: 44100,
    bits_per_sample: 16,
  })

  static readonly CD_MONO = new WavHeader({
    audio_format: WavAudioFormat.PCM_INTEGER,
    channel_count: 1,
    sample_rate: 44100,
    bits_per_sample: 16,
  })
}
