import p5 from 'p5'

export class LazyP5<T> {
  init_func: (p: p5) => T
  #value?: T = undefined
  initialized: boolean

  constructor(init_func: (p: p5) => T) {
    this.init_func = init_func
    this.initialized = false
  }

  get_value(p: p5): T {
    if (!this.initialized) {
      this.#value = this.init_func(p)
      this.initialized = true
    }

    // at this point #value will always be defined
    return this.#value as T
  }
}
