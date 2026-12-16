import { mod } from '../math/mod.ts'

export function rotate_right<T>(array: T[], places: number): T[] {
  // where does the element at index 0 go after rotating right?
  const start_index = mod(places, array.length)
  if (start_index === 0) {
    return array
  }

  // how many elements from start_index to the end of the array?
  const right_length = array.length - start_index
  const right_slice = array.slice(0, right_length)
  const left_slice = array.slice(right_length, array.length)

  return [...left_slice, ...right_slice]
}
