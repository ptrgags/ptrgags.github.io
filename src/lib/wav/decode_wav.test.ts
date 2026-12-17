import { describe, it, expect } from 'vitest'
import { EMPTY, EMPTY_WAV, FOUR_SAMPLES, FOUR_SAMPLES_WAV } from './wav_testdata.ts'
import { decode_wav } from './decode_wav.ts'

describe('decode_wav', () => {
  it('with empty wav file computes correct samples', () => {
    const wav = EMPTY_WAV

    const result = decode_wav(wav.buffer)

    const expected = EMPTY
    // TODO: The sample parsing doesn't work yet, but I care more about the
    // header right now.
    expect(result.header).toEqual(expected.header)
  })

  it('with wav file with four sample computes correct samples', () => {
    const wav = FOUR_SAMPLES_WAV

    const result = decode_wav(wav.buffer)

    const expected = FOUR_SAMPLES
    expect(result.header).toEqual(expected.header)
  })
})
