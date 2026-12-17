import { describe, it, expect } from 'vitest'

import { EMPTY_SAMPLES, EMPTY_WAV, FOUR_SAMPLES_WAV, FOUR_SAMPLES } from './wav_testdata.js'
import { encode_wav } from './encode_wav.js'

describe('encode_wav', () => {
  it('with no samples generates empty wav file', () => {
    const samples = EMPTY_SAMPLES

    const result = new Uint8Array(encode_wav(samples))

    const expected = EMPTY_WAV
    expect(result).toEqual(expected)
  })

  it('with samples generates valid wav file', () => {
    // 4 samples is 44100/4 = 11025 Hz tone exactly
    const samples = FOUR_SAMPLES

    const result = new Uint8Array(encode_wav(samples))

    const expected = FOUR_SAMPLES_WAV
    expect(result).toEqual(expected)
  })
})
