/**
 * Like Lazy<T, ArgType>, but for asynchronous setup (e.g. fetching resources
 * over the network). This manages the promise to make sure it is only called
 * once.
 * @see Lazy
 *
 * @template T The type of the value stored
 * @template ArgType Argument type for the init_func callback. This is used mainly
 * for dependency injection. For example, in some cases I need a reference
 * to the p5 library to create a derived resource at the appropriate time.
 */
export class LazyAsync<T, ArgType = void> {
  init_func: (arg: ArgType) => Promise<T>
  initialized: boolean = false
  loading_promise?: Promise<T>
  #value?: T

  constructor(init_func: (arg: ArgType) => Promise<T>) {
    this.init_func = init_func
    this.initialized = false
    this.loading_promise = undefined
  }

  async get_value(arg: ArgType): Promise<T> {
    // If we already did the setup
    if (this.initialized) {
      // #value is set at the same time as initialized so this will
      // be T, never undefined.
      return this.#value as T
    }

    if (!this.loading_promise) {
      this.loading_promise = this.init_func(arg)
    }

    this.#value = await this.loading_promise
    this.initialized = true
    return this.#value
  }
}
