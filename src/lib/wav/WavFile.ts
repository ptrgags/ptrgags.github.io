import type { WavHeader } from './WavHeader.ts'

export class WavFile {
  header: WavHeader
  samples: Float32Array
  constructor(header: WavHeader, samples: Float32Array) {
    this.header = header
    this.samples = samples
  }
}
