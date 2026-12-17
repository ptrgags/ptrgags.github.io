import type { Transport } from './Transport.ts'

export interface SFXOptions {
  schedule: (time: number) => void
}

export class SoundEffects {
  sfx: Map<string, SFXOptions>
  transport: Transport
  event_ids: number[]

  constructor(transport: Transport) {
    this.sfx = new Map()
    this.transport = transport
    this.event_ids = []
  }

  register(id: string, options: SFXOptions) {
    this.sfx.set(id, options)
  }

  play(id: string) {
    const options = this.sfx.get(id)
    if (!options) {
      throw new Error(`Unknown music ID: ${id}`)
    }

    const event_id = this.transport.schedule_now(options.schedule)
    this.event_ids.push(event_id)
    this.transport.start()
  }

  clear() {
    this.transport.unschedule(...this.event_ids)
    this.event_ids = []
  }
}
