import type { ToneEvent, TransportInstance } from 'tone'
import type { TransportTime } from 'tone/build/esm/core/type/Units'

function assert_initialized(
  transport: TransportInstance | undefined,
): asserts transport is TransportInstance {
  if (!transport) {
    throw new Error('Tone transport not set, did you forget to call Transport.init()?')
  }
}

export class Transport {
  transport?: TransportInstance
  constructor() {
    this.transport = undefined
  }

  init(tone_transport: TransportInstance) {
    this.transport = tone_transport
  }

  get time_ticks(): number {
    assert_initialized(this.transport)
    return this.transport.ticks / this.transport.PPQ
  }

  set_loop(start_time: TransportTime, end_time: TransportTime) {
    assert_initialized(this.transport)
    this.transport.setLoopPoints(start_time, end_time)
    this.transport.loop = true
  }

  jump_to(time: TransportTime) {
    assert_initialized(this.transport)
    this.transport.position = time
  }

  start() {
    assert_initialized(this.transport)
    this.transport.start()
  }

  stop() {
    assert_initialized(this.transport)
    this.transport.stop()
  }

  schedule_now(callback: (time: number) => void): number {
    assert_initialized(this.transport)
    return this.transport.scheduleOnce(callback, '+0.1')
  }

  unschedule(...event_ids: number[]) {
    assert_initialized(this.transport)
    for (const id of event_ids) {
      this.transport.clear(id)
    }
  }
}
