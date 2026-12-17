import type { ToneEvent } from 'tone'
import type { Transport } from './Transport.ts'

export interface MusicOptions {
  schedule: () => ToneEvent
  // Start and end measures if a loop is set
  loop?: [number, number]
}

export class BackgroundMusic {
  music: Map<string, MusicOptions>
  transport: Transport
  scheduled_events: ToneEvent[]

  constructor(transport: Transport) {
    this.music = new Map()
    this.transport = transport
    this.scheduled_events = []
  }

  register(id: string, options: MusicOptions) {
    this.music.set(id, options)
  }

  play(id: string) {
    const options = this.music.get(id)
    if (!options) {
      throw new Error(`Unknown music ID: ${id}`)
    }

    const event = options.schedule()
    event.start(0)
    this.scheduled_events.push(event)

    if (options.loop) {
      const [start_measure, end_measure] = options.loop
      const start_time = `${start_measure}:0`
      const end_time = `${end_measure}:0`
      this.transport.set_loop(start_time, end_time)
    }

    this.transport.jump_to(0)
    this.transport.start()
  }

  clear() {
    for (const event of this.scheduled_events) {
      event.cancel()
    }

    this.scheduled_events = []
  }
}
