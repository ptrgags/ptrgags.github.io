import { mod } from '../math/mod.ts'

export function rotate_right<T>(array: T[], places: number): T[] {
  const start_index = mod(places, array.length)
  if (start_index === 0) {
    return array
  }

  // lengths in the final result
  const right_length = array.length - start_index
  const left_length = array.length - right_length

  const right_section = array.slice(0, right_length)
  const left_section = array.slice(start_index, start_index + left_length)

  return [...left_section, ...right_section]
}
