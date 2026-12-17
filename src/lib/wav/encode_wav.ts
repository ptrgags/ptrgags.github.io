import { Tween } from '../animation/Tween.js'
import { write_ascii } from '../binary/write_ascii.js'
import { type WavFile } from './WavFile.js'
import { WavAudioFormat } from './WavHeader.js'

// WAV uses little-endian, see https://en.wikipedia.org/wiki/WAV#WAV_file_header
const LITTLE_ENDIAN = true

const HEADER_SIZE = 44

// max value is 0b01111111 11111111 = 2^15 - 1
const MAX_VALUE_I16 = (1 << 15) - 1
// min value is 0b10000000 00000000 = -2^15
const MIN_VALUE_I16 = -(2 ** 15)

// we want to map [-1, 1] to [MIN, MAX].
const TWEEN_TO_I16 = Tween.scalar(MIN_VALUE_I16, MAX_VALUE_I16, -1, 2)

/**
 * Convert a sample value to a signed 16-bit integer
 * @param {number} sample The sample value in [-1, 1]
 * @returns an integer in the range of an i16
 */
function to_i16(sample: number) {
  const interpolated = TWEEN_TO_I16.get_value(sample)
  return Math.round(interpolated)
}

/**
 * Encode a WAV file. I'm only generating mono waveforms
 *
 * This is loosely following https://devtails.xyz/@adam/how-to-write-a-wav-file-in-javascript
 * @param {Float32Array} samples Audio samples
 * @returns {ArrayBuffer}
 */
export function encode_wav(wav: WavFile): ArrayBuffer {
  const { header, samples } = wav
  const data_length = header.bytes_per_sample * samples.length
  const byte_length = HEADER_SIZE + data_length
  const buffer = new ArrayBuffer(byte_length)
  const data_view = new DataView(buffer)

  if (header.audio_format === WavAudioFormat.FLOAT) {
    throw new Error('not implemented: encoding WAV file with f32 values')
  }

  // RIFF header ----------------------------
  let offset = write_ascii(data_view, 'RIFF', 0)

  // file size minus 8 bytes for the RIFF header
  data_view.setUint32(offset, byte_length - 8, LITTLE_ENDIAN)
  offset += 4

  // WAVE header ---------------------------------
  offset = write_ascii(data_view, 'WAVE', offset)

  // "fmt " magic number
  offset = write_ascii(data_view, 'fmt ', offset)

  // chunk size minus the 8-byte header = 16 bytes
  data_view.setUint32(offset, 16, LITTLE_ENDIAN)
  offset += 4

  // audio format, either PCM integer or 32-bit float. Right now I only
  // support the former
  data_view.setUint16(offset, header.audio_format, LITTLE_ENDIAN)
  offset += 2

  // number of channels. 1 for mono
  data_view.setUint16(offset, header.channel_count, LITTLE_ENDIAN)
  offset += 2

  // sample rate in cycles/second
  data_view.setUint32(offset, header.sample_rate, LITTLE_ENDIAN)
  offset += 4

  // bytes to read per second
  data_view.setUint32(offset, header.bytes_per_sec, LITTLE_ENDIAN)
  offset += 4

  // bytes per block = number of channels * bytes per sample
  data_view.setUint16(offset, header.bytes_per_block, LITTLE_ENDIAN)
  offset += 2

  // 16 bits per sample
  data_view.setUint16(offset, header.bits_per_sample, LITTLE_ENDIAN)
  offset += 2

  // "data" magic number
  offset = write_ascii(data_view, 'data', offset)

  data_view.setUint32(offset, data_length, LITTLE_ENDIAN)
  offset += 4

  for (const [i, value] of samples.entries()) {
    data_view.setInt16(offset + header.bytes_per_sample * i, to_i16(value), LITTLE_ENDIAN)
  }
  offset += header.bytes_per_sample * samples.length

  if (offset !== byte_length) {
    console.log('actual', offset, 'expected', byte_length)
    throw new Error('whoops, my offsets are off')
  }

  return buffer
}

/**
 * Encode a WAV file to a File object e.g. to be downloaded
 * @param samples Array of samples (in the range [-1, 1])
 * @param filename Filename that must end with .wave
 * @returns A file suitable for downloading
 */
export function encode_wav_file(samples: WavFile, filename: string): File {
  if (!filename.endsWith('.wav')) {
    throw new Error('filename must end with .wav')
  }

  return new File([encode_wav(samples)], filename, { type: 'audio/wav' })
}
