import { describe, it, expect } from 'vitest'
import { EMPTY_SAMPLES, EMPTY_WAV, FOUR_SAMPLES, FOUR_SAMPLES_WAV } from './wav_testdata.ts'
import { decode_wav } from './decode_wav.ts'

describe('decode_wav', () => {
  it('with empty wav file computes correct samples', () => {
    const wav = EMPTY_WAV

    const result = decode_wav(wav.buffer)

    const expected = EMPTY_SAMPLES
    expect(result).toEqual(expected)
  })

  it('with wav file with four sample computes correct samples', () => {
    const wav = FOUR_SAMPLES_WAV

    const result = decode_wav(wav.buffer)

    const expected = FOUR_SAMPLES
    expect(result).toEqual(expected)
  })
})
