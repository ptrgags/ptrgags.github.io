import { Tween } from '../animation/Tween.ts'
import { WavFile } from './WavFile.ts'
import { WavAudioFormat, WavHeader } from './WavHeader.ts'

const LITTLE_ENDIAN = true

export interface RiffChunk {
  magic: string
  // length, not including padding byte
  length: number
  data: DataView
}

const UTF8 = new TextDecoder('utf-8')
function decode_magic(data_view: DataView, offset: number): string {
  return UTF8.decode(new Uint8Array(data_view.buffer, data_view.byteOffset + offset, 4))
}

/**
 * Check the riff header
 * @param view
 * @returns The data portion of the RIFF chunk, which is the WAVE chunk
 */
function check_riff_chunk(view: DataView) {
  const magic = decode_magic(view, 0)
  if (magic !== 'RIFF') {
    throw new Error('incorrect RIFF magic: ' + magic)
  }

  const data_length = view.getUint32(4, LITTLE_ENDIAN)
  if (data_length !== view.byteLength - 8) {
    console.log('expected', view.byteLength - 8, 'got', data_length)
    throw new Error('invalid length in riff chunk')
  }
}

function parse_wav_header(view: DataView): WavHeader {
  let offset = 0
  const magic = decode_magic(view, 0)
  if (magic !== 'fmt ') {
    throw new Error("incorrect 'fmt ' magic: " + magic)
  }
  offset += 4

  const block_size = view.getUint32(offset, LITTLE_ENDIAN)
  offset += 4
  if (block_size !== 16) {
    throw new Error('block size should be 16, got: ' + block_size)
  }

  const audio_format = view.getUint16(offset, LITTLE_ENDIAN)
  offset += 2
  if (audio_format !== WavAudioFormat.PCM_INTEGER && audio_format !== WavAudioFormat.FLOAT) {
    throw new Error('audio format must be PCM(1) or FLOAT(3), got: ' + audio_format)
  }

  const channel_count = view.getUint16(offset, LITTLE_ENDIAN)
  offset += 2

  const sample_rate = view.getUint32(offset, LITTLE_ENDIAN)
  offset += 4

  const bytes_per_sec = view.getUint32(offset, LITTLE_ENDIAN)
  offset += 4

  const bytes_per_block = view.getUint16(offset, LITTLE_ENDIAN)
  offset += 2

  const bits_per_sample = view.getUint16(offset, LITTLE_ENDIAN)
  offset += 2

  const header = new WavHeader({
    audio_format: audio_format as WavAudioFormat,
    channel_count,
    sample_rate,
    bits_per_sample,
  })

  if (bytes_per_sec !== header.bytes_per_sec) {
    throw new Error('incorrect bytes per sec: ' + bytes_per_sec)
  }

  if (bytes_per_block !== header.bytes_per_block) {
    throw new Error('incorrect bytes_per_block: ' + bytes_per_block)
  }

  return header
}

// max value is 0b01111111 11111111 = 2^15 - 1
const MAX_VALUE_I16 = (1 << 15) - 1
// min value is 0b10000000 00000000 = -2^15
const MIN_VALUE_I16 = -(2 ** 15)

// we want to map [MIN, MAX] to [-1, 1]
const TWEEN_FROM_I16 = Tween.scalar(-1, 1, MIN_VALUE_I16, MAX_VALUE_I16 - MIN_VALUE_I16)

function from_i16(sample: number): number {
  return TWEEN_FROM_I16.get_value(sample)
}

function parse_samples(header: WavHeader, view: DataView): Float32Array {
  if (header.audio_format === WavAudioFormat.FLOAT) {
    return new Float32Array(view.buffer, view.byteOffset).slice()
  }

  if (header.bits_per_sample !== 16) {
    console.warn('not yet supported: sample depth other than 16')
    return new Float32Array([])
  }

  const samples_u16 = new Uint16Array(view.buffer, view.byteOffset)
  const result = new Float32Array(samples_u16.length)
  for (let i = 0; i < samples_u16.length; i++) {
    result[i] = from_i16(samples_u16[i])
  }
  return result
}

export function decode_wav(wav_buffer: ArrayBuffer): WavFile {
  const riff_view = new DataView(wav_buffer)
  check_riff_chunk(riff_view)

  const WAV_OFFSET = 12
  const wav_view = new DataView(wav_buffer, WAV_OFFSET)
  const header = parse_wav_header(wav_view)

  const DATA_OFFSET = WAV_OFFSET + 24
  const data_view = new DataView(wav_buffer, DATA_OFFSET)
  const samples = parse_samples(header, data_view)

  return new WavFile(header, samples)
}
