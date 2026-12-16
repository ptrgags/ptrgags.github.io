/**
 * Calculation computed lazily on the first get_value() call.
 *
 * 1. This can be used to defer initialization (e.g. some things in p5.js can
 * only be done after the sketch is constructed)
 * 2. get_value() is idempotent, so when a Lazy is shared, the init function is
 * called at most once. This can be handy for avoiding repeating calculations
 * for shared resources with involved setup
 *
 * @template T The type of the value stored
 * @template ArgType Argument type for the init_func callback. This is used mainly
 * for dependency injection. For example, in some cases I need a reference
 * to the p5 library to create a derived resource at the appropriate time.
 */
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
