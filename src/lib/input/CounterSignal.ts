import { mod } from '../math/mod.ts'
import type { AnalogSignal } from './Signal.ts'

export class CounterSignal implements AnalogSignal {
  /**
   * Signal that returns either +1, -1 or 0
   */
  increment_signal: AnalogSignal
  #value: number
  length: number

  constructor(increment_signal: AnalogSignal, num_values: number, initial_value: number = 0) {
    this.increment_signal = increment_signal
    this.length = num_values

    this.#value = initial_value
  }

  update(time: number): void {
    this.increment_signal.update(time)

    const increment = this.increment_signal.value
    this.#value += increment
    this.#value = mod(this.#value, this.length)
  }

  get value(): number {
    return this.#value
  }
}
