import type { TransportInstance } from 'tone'

export interface MusicOptions {
  schedule: () => void
  // Start and end measures if a loop is set
  loop?: [number, number]
}

export class BackgroundMusic {
  music: Map<string, MusicOptions>

  constructor() {
    this.music = new Map()
  }

  register(id: string, options: MusicOptions) {
    this.music.set(id, options)
  }

  play(id: string, transport: TransportInstance) {
    const options = this.music.get(id)
    if (!options) {
      throw new Error(`Unknown music ID: ${id}`)
    }

    options.schedule()

    if (options.loop) {
      const [start_measure, end_measure] = options.loop
      const start_time = `${start_measure}:0`
      const end_time = `${end_measure}:0`
      transport.setLoopPoints(start_time, end_time)
      transport.loop = true
    }

    transport.position = 0
    transport.start()
  }
}
