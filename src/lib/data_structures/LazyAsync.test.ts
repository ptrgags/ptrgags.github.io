import { describe, it, expect } from 'vitest'
import { LazyAsync } from './LazyAsync.ts'

describe('LazyAsync', () => {
  it('Before first get_value does not call init function', async () => {
    let called = false
    const lazy = new LazyAsync(async () => {
      called = true
      return 3
    })

    expect(called).toBe(false)
    expect(lazy.initialized).toBe(false)
  })

  it('Accessing value calls initialization function', async () => {
    let called = false
    const lazy = new LazyAsync(async () => {
      called = true
      return 3
    })

    const result = await lazy.get_value()

    expect(called).toBe(true)
    expect(lazy.initialized).toBe(true)
    expect(result).toBe(3)
  })

  it('Works with type that allows undefined', async () => {
    let called = false
    const lazy: LazyAsync<number | undefined> = new LazyAsync(async () => {
      called = true
      return undefined
    })

    const result = await lazy.get_value()
    expect(result).toBeUndefined()
    expect(lazy.initialized).toBe(true)
  })

  it('Works with argument', async () => {
    let called = false
    const lazy = new LazyAsync(async (x: number) => {
      called = true
      return x
    })

    const result = await lazy.get_value(5)

    const expected = 5
    expect(result).toEqual(expected)
    expect(lazy.initialized).toBe(true)
  })

  it('when shared, init function is only called once', async () => {
    let call_count = 0
    const lazy = new LazyAsync(async () => {
      call_count++
      return call_count
    })

    const result1 = await lazy.get_value()
    const result2 = await lazy.get_value()

    const expected = 1
    expect(result1).toEqual(expected)
    expect(result2).toEqual(expected)
    expect(call_count).toEqual(1)
  })
})
