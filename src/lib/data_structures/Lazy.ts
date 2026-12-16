export class Lazy<T, ArgType = void> {
  init_func: (arg: ArgType) => T
  initialized: boolean
  #value?: T = undefined

  constructor(init_func: (arg: ArgType) => T) {
    this.init_func = init_func
    this.initialized = false
  }

  get_value(arg: ArgType): T {
    // Check `this.initialized` rather than `this.#value`
    // to ensure this works
    if (!this.initialized) {
      this.#value = this.init_func(arg)
      this.initialized = true
    }

    // `#value` gets set at the same time as `initialized` so the result
    // will always be T, not undefined (unless T is a type that allows undefined)
    return this.#value as T
  }
}
