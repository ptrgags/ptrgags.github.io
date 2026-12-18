import { describe, it, expect } from 'vitest'
import { Lazy } from './Lazy.ts'

describe('Lazy', () => {
  it('Before first get_value does not call init function', () => {
    let called = false
    const lazy = new Lazy(() => {
      called = true
      return 3
    })

    expect(called).toBe(false)
    expect(lazy.initialized).toBe(false)
  })

  it('Accessing value calls initialization function', () => {
    let called = false
    const lazy = new Lazy(() => {
      called = true
      return 3
    })

    const result = lazy.get_value()

    expect(called).toBe(true)
    expect(lazy.initialized).toBe(true)
    expect(result).toBe(3)
  })

  it('Works with type that allows undefined', () => {
    let called = false
    const lazy: Lazy<number | undefined> = new Lazy(() => {
      called = true
      return undefined
    })

    const result = lazy.get_value()
    expect(result).toBeUndefined()
    expect(lazy.initialized).toBe(true)
  })

  it('Works with argument', () => {
    let called = false
    const lazy = new Lazy((x: number) => {
      called = true
      return x
    })

    const result = lazy.get_value(5)

    const expected = 5
    expect(result).toEqual(expected)
    expect(lazy.initialized).toBe(true)
  })

  it('when shared, init function is only called once', () => {
    let call_count = 0
    const lazy = new Lazy(() => {
      call_count++
      return call_count
    })

    const result1 = lazy.get_value()
    const result2 = lazy.get_value()

    const expected = 1
    expect(result1).toEqual(expected)
    expect(result2).toEqual(expected)
    expect(call_count).toEqual(1)
  })
})
