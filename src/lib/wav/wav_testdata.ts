import { WavFile } from './WavFile.js'
import { WavHeader } from './WavHeader.js'

const RIFF_HEADER = ['R'.charCodeAt(0), 'I'.charCodeAt(0), 'F'.charCodeAt(0), 'F'.charCodeAt(0)]
const WAVE_HEADER = ['W'.charCodeAt(0), 'A'.charCodeAt(0), 'V'.charCodeAt(0), 'E'.charCodeAt(0)]
const FMT_HEADER = ['f'.charCodeAt(0), 'm'.charCodeAt(0), 't'.charCodeAt(0), ' '.charCodeAt(0)]
const DATA_HEADER = ['d'.charCodeAt(0), 'a'.charCodeAt(0), 't'.charCodeAt(0), 'a'.charCodeAt(0)]

export const EMPTY = new WavFile(WavHeader.CD_MONO, new Float32Array())
export const EMPTY_WAV = new Uint8Array([
  ...RIFF_HEADER,
  // data length - 8 bytes
  // the header is always 44 bytes, -8 gives 36
  36,
  0,
  0,
  0,
  ...WAVE_HEADER,
  ...FMT_HEADER,
  // fmt chunk size = 16
  16,
  0,
  0,
  0,
  // audio format 1 = PCM
  1,
  0,
  // number of channels = 1 (mono)
  1,
  0,
  // sample rate 44100 = 172 * 256 + 68
  68,
  172,
  0,
  0,
  // bytes per second 88200 = 1 * 256^2 + 88 * 256 + 136
  136,
  88,
  1,
  0,
  // bytes per sample
  WavHeader.CD_MONO.bytes_per_sample,
  0,
  // bits per sample
  WavHeader.CD_MONO.bits_per_sample,
  0,
  ...DATA_HEADER,
  // data length = 0 bytes
  0,
  0,
  0,
  0,
])

// 4 samples is 44100/4 = 11025 Hz tone exactly
export const FOUR_SAMPLES = new WavFile(WavHeader.CD_MONO, new Float32Array([1, 1, -1, -1]))
export const FOUR_SAMPLES_WAV = new Uint8Array([
  ...RIFF_HEADER,
  // data length - 8 bytes
  // the header is always 44 bytes, + 8 bytes for the data, -8 bytes = 44
  44,
  0,
  0,
  0,
  ...WAVE_HEADER,
  ...FMT_HEADER,
  // fmt chunk size = 16
  16,
  0,
  0,
  0,
  // audio format 1 = PCM
  1,
  0,
  // number of channels = 1 (mono)
  1,
  0,
  // sample rate 44100 = 172 * 256 + 68
  68,
  172,
  0,
  0,
  // bytes per second 88200 = 1 * 256^2 + 88 * 256 + 136
  136,
  88,
  1,
  0,
  // bytes per sample
  WavHeader.CD_MONO.bytes_per_sample,
  0,
  // bits per sample
  WavHeader.CD_MONO.bits_per_sample,
  0,
  ...DATA_HEADER,
  // data length = 8 bytes
  8,
  0,
  0,
  0,
  // data itself (4 samples, 2 bytes each)
  // 1 gets mapped to the max value of
  // 0b01111111 1111111 = 0x7F FF
  // but written in little endian as FF 7F
  0xff,
  0x7f,
  0xff,
  0x7f,
  // -1 is mapped to the smallest value
  // 010000000 0000000 = 0x80 0x00
  // in little endian this is 00 80
  0x00,
  0x80,
  0x00,
  0x80,
])
