import * as Tone from 'tone'
import { BackgroundMusic, type MusicOptions } from './BackgroundMusic.ts'
import { SoundEffects, type SFXOptions } from './SoundEffects.ts'

export class SoundSystem {
  audio_ready: boolean
  events: EventTarget
  music: BackgroundMusic
  sfx: SoundEffects

  constructor() {
    this.audio_ready = false
    this.events = new EventTarget()

    this.music = new BackgroundMusic()
    this.sfx = new SoundEffects()
  }

  async init() {
    await Tone.start()
    this.audio_ready = true
  }

  // transport ============================================================
  get time_ticks(): number {
    if (!this.audio_ready) {
      return 0
    }

    const transport = Tone.getTransport()
    return transport.ticks / transport.PPQ
  }

  // Music ==================================================================
  register_music(id: string, options: MusicOptions) {
    this.music.register(id, options)
  }

  play_music(id: string) {
    if (!this.audio_ready) {
      throw new Error('Audio not yet ready! Did you call init()?')
    }

    this.music.play(id, Tone.getTransport())
  }

  // Sound Effects ===========================================================
  register_sfx(id: string, options: SFXOptions) {
    this.sfx.register(id, options)
  }

  play_sfx(id: string) {
    if (!this.audio_ready) {
      throw new Error('Audio not yet ready! Did you call init()?')
    }

    this.sfx.play(id, Tone.getTransport())
  }
}
