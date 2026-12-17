import type { TransportInstance } from 'tone'

export interface SFXOptions {
  schedule: (time: number) => void
}

export class SoundEffects {
  sfx: Map<string, SFXOptions>

  constructor() {
    this.sfx = new Map()
  }

  register(id: string, options: SFXOptions) {
    this.sfx.set(id, options)
  }

  play(id: string, transport: TransportInstance) {
    const options = this.sfx.get(id)
    if (!options) {
      throw new Error(`Unknown music ID: ${id}`)
    }

    transport.scheduleOnce((time) => {
      options.schedule(time)
    }, '+0.1')

    transport.start()
  }
}
