import { describe, it, expect } from 'vitest'
import { rotate_right } from './rotate_right.ts'

describe('rotate_right', () => {
  it('with empty array returns empty array', () => {
    const array: number[] = []

    const result = rotate_right(array, 2)

    const expected: number[] = []
    expect(result).toEqual(expected)
  })

  it('with single element is a no-op', () => {
    const array = [1]

    const result = rotate_right(array, 2)

    const expected = [1]
    expect(result).toEqual(expected)
  })

  it('with 0 places returns same array', () => {
    const array = [1, 2, 3, 4]

    const result = rotate_right(array, 0)

    const expected = array
    expect(result).toEqual(expected)
  })

  it('with positive places cycles array to the right', () => {
    const array = [1, 2, 3, 4]

    const result = rotate_right(array, 2)

    const expected = [3, 4, 1, 2]
    expect(result).toEqual(expected)
  })

  it('with negative places cycles array to the left', () => {
    const array = [1, 2, 3, 4]

    const result = rotate_right(array, -1)

    const expected = [2, 3, 4, 1]
    expect(result).toEqual(expected)
  })

  it('with places equal to length of array returns same array', () => {
    const array = [1, 2, 3, 4]

    const result = rotate_right(array, 4)

    const expected = array
    expect(result).toEqual(expected)
  })

  it('with places larger than array returns correct cycled array', () => {
    const array = [1, 2, 3, 4]

    const result = rotate_right(array, 11)

    const expected = [2, 3, 4, 1]
    expect(result).toEqual(expected)
  })

  it('with places large and negative returns correct cycled array', () => {
    const array = [1, 2, 3, 4]

    const result = rotate_right(array, -5)

    const expected = [2, 3, 4, 1]
    expect(result).toEqual(expected)
  })
})
