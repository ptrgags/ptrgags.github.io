import { describe, it, expect, test } from 'vitest'
import { Grid, griderator, GridIndex } from './Grid'
import { CardinalDirection } from './CardinalDirection'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { Point2P } from '../math/pga2d/Point2P.ts'
import { Rect } from '../primitives/Rect.ts'

describe('GridIndex', () => {
  it('left returns negative value at left boundary', () => {
    const index = new GridIndex(1, 0)

    const result = index.left()

    const expected = new GridIndex(1, -1)
    expect(result).toEqual(expected)
  })

  it('left computes left neighbor', () => {
    const index = new GridIndex(1, 5)

    const result = index.left()

    const expected = new GridIndex(1, 4)
    expect(result).toEqual(expected)
  })

  it('right computes right neighbor', () => {
    const index = new GridIndex(1, 5)

    const result = index.right()

    const expected = new GridIndex(1, 6)
    expect(result).toEqual(expected)
  })

  it('up returns negative value at top boundary', () => {
    const index = new GridIndex(0, 1)

    const result = index.up()

    const expected = new GridIndex(-1, 1)
    expect(result).toEqual(expected)
  })

  it('up computes upwards neighbor', () => {
    const index = new GridIndex(1, 5)

    const result = index.up()

    const expected = new GridIndex(0, 5)
    expect(result).toEqual(expected)
  })

  it('down computes downwards neighbor', () => {
    const index = new GridIndex(1, 5)

    const result = index.down()

    const expected = new GridIndex(2, 5)
    expect(result).toEqual(expected)
  })

  describe('direction_to', () => {
    it('with same index returns undefined', () => {
      const index = new GridIndex(1, 5)

      const result = index.direction_to(index)

      expect(result).toBeUndefined()
    })

    it('with non-adjacent index returns undefined', () => {
      const a = new GridIndex(1, 5)
      const b = new GridIndex(3, 5)

      const result = a.direction_to(b)

      expect(result).toBeUndefined()
    })

    test.each([
      ['right', 1, 6, CardinalDirection.RIGHT],
      ['up', 0, 5, CardinalDirection.UP],
      ['left', 1, 4, CardinalDirection.LEFT],
      ['down', 2, 5, CardinalDirection.DOWN],
    ])('with adjacent cell returns the correct direction: %s', (label, i, j, expected) => {
      const a = new GridIndex(1, 5)
      const neighbor = new GridIndex(i, j)

      const result = a.direction_to(neighbor)

      expect(result).toBe(expected)
    })
  })

  describe('to_world', () => {
    it('computes correct position without offset', () => {
      const index = new GridIndex(1, 3)
      const offset = Point2P.ORIGIN
      const stride = new Direction2P(2, 4)

      const result = index.to_world(offset, stride)

      const expected = new Point2P(6, 4)
      expect(result).toBePoint2P(expected)
    })

    it('computes correct position with offset', () => {
      const index = new GridIndex(1, 3)
      const offset = new Point2P(4, 4)
      const stride = new Direction2P(2, 4)

      const result = index.to_world(offset, stride)

      const expected = new Point2P(10, 8)
      expect(result).toBePoint2P(expected)
    })
  })
})

describe('griderator', () => {
  it('calls the callback for the given number of rows and columns', () => {
    const result: number[][] = []
    griderator(2, 3, (i, j) => {
      result.push([i, j])
    })

    const expected = [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ]
    expect(result).toEqual(expected)
  })
})

describe('Grid', () => {
  it('pre-allocates the array with undefined values', () => {
    const grid = new Grid(4, 5)

    for (const entry of grid) {
      expect(entry).toBeUndefined()
    }
  })

  it('entries enumerates the entries', () => {
    const grid = new Grid(2, 2)
    grid.fill((index) => {
      return index.i
    })

    const result = []
    for (const x of grid.entries()) {
      result.push(x)
    }

    const expected = [
      [0, 0],
      [1, 0],
      [2, 1],
      [3, 1],
    ]
    expect(result).toEqual(expected)
  })

  it('iter_vertical_edges iterates all grid edges', () => {
    const grid = new Grid<number>(2, 2)

    const result = grid.iter_vertical_edges().toArray()

    const expected = [
      // first row
      { right: new GridIndex(0, 0) },
      { left: new GridIndex(0, 0), right: new GridIndex(0, 1) },
      { left: new GridIndex(0, 1) },
      // second row
      { right: new GridIndex(1, 0) },
      { left: new GridIndex(1, 0), right: new GridIndex(1, 1) },
      { left: new GridIndex(1, 1) },
    ]
    expect(result).toEqual(expected)
  })

  it('iter_horizontal_edges iterates all grid edges', () => {
    const grid = new Grid<number>(2, 2)

    const result = grid.iter_horizontal_edges().toArray()

    const expected = [
      // first column
      { below: new GridIndex(0, 0) },
      { above: new GridIndex(0, 0), below: new GridIndex(1, 0) },
      { above: new GridIndex(1, 0) },
      // second column
      { below: new GridIndex(0, 1) },
      { above: new GridIndex(0, 1), below: new GridIndex(1, 1) },
      { above: new GridIndex(1, 1) },
    ]
    expect(result).toEqual(expected)
  })

  it('fill populates the array with the callback values', () => {
    const grid = new Grid(2, 2)

    grid.fill((index) => {
      const { i, j } = index

      return i * 2 + j
    })
    const result = [...grid]

    const expected = [0, 1, 2, 3]
    expect(result).toEqual(expected)
  })

  it('for_each calls a callback at each grid cell', () => {
    const grid: Grid<number> = new Grid(2, 2)
    grid.fill((index) => {
      const { i, j } = index

      return i * 2 + j
    })

    const indices: GridIndex[] = []
    const values: number[] = []
    grid.for_each((index, value) => {
      indices.push(index)
      values.push(value)
    })

    const expected_indices = [
      new GridIndex(0, 0),
      new GridIndex(0, 1),
      new GridIndex(1, 0),
      new GridIndex(1, 1),
    ]
    const expected_values = [0, 1, 2, 3]
    expect(indices).toEqual(expected_indices)
    expect(values).toEqual(expected_values)
  })

  it('map computes a new grid of the same size', () => {
    const grid = new Grid(2, 2)
    grid.fill((index) => {
      const { i, j } = index

      return i + j
    })

    const result_grid = grid.map((index, x) => {
      const { i, j } = index
      return `(${i}, ${j}): ${x}`
    })
    const result_values = [...result_grid]

    const expected = ['(0, 0): 0', '(0, 1): 1', '(1, 0): 1', '(1, 1): 2']
    expect(result_values).toEqual(expected)
  })

  it('map array returns results in an array instead of a Grid', () => {
    const grid = new Grid(2, 2)
    grid.fill((index) => {
      const { i, j } = index

      return i + j
    })

    const result = grid.map_array((index, x) => {
      const { i, j } = index
      return `(${i}, ${j}): ${x}`
    })

    const expected = ['(0, 0): 0', '(0, 1): 1', '(1, 0): 1', '(1, 1): 2']
    expect(result).toEqual(expected)
  })

  it('set_1d with 2D index throws for out of bounds', () => {
    const grid = new Grid(4, 4)

    expect(() => {
      grid.set(new GridIndex(4, 0), 'oops')
    }).toThrow('index out of bounds')
  })

  it('set_2d sets value', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(2, 1)

    grid.set(index, 'foo')
    const result = grid.get(index)

    expect(result).toBe('foo')
  })

  it('get with 2D index throws for out of bounds', () => {
    const grid = new Grid(4, 4)

    expect(() => {
      grid.get(new GridIndex(4, 0))
    }).toThrow('index out of bounds')
  })

  it('get with 2D index returns correct grid entry', () => {
    const grid = new Grid(4, 4)
    grid.fill((index) => {
      return index
    })
    const index = new GridIndex(2, 1)

    const result = grid.get(index)
    expect(result).toEqual(index)
  })

  it('hash with 2D index returns 1D array index', () => {
    const grid = new Grid(2, 3)
    const index = new GridIndex(1, 1)

    const result = grid.hash(index)

    // 1 * 3 + 1 = 4
    const expected = 4
    expect(result).toBe(expected)
  })

  it('right with index at right edge returns undefined', () => {
    const grid = new Grid(4, 4)
    const on_edge = new GridIndex(0, 3)

    const result = grid.right(on_edge)

    expect(result).toBeUndefined()
  })

  it('right with index in bounds returns right neighbor', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(0, 2)

    const result = grid.right(index)

    const expected = new GridIndex(0, 3)
    expect(result).toEqual(expected)
  })

  it('down with index at bottom edge returns undefined', () => {
    const grid = new Grid(4, 4)
    const on_edge = new GridIndex(3, 0)

    const result = grid.down(on_edge)

    expect(result).toBeUndefined()
  })

  it('down with index in bounds returns downward neighbor', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(2, 0)

    const result = grid.down(index)

    const expected = new GridIndex(3, 0)
    expect(result).toEqual(expected)
  })

  it('get_neighbors with index out of bounds returns empty array', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(10, 5)

    const result = grid.get_neighbors(index)

    const expected: GridIndex[] = []
    expect(result).toEqual(expected)
  })

  it('get_neighbors with index in the middle of the grid returns 4 neighbors in CCW order', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(2, 1)

    const result = grid.get_neighbors(index)

    const expected = [
      new GridIndex(2, 2),
      new GridIndex(1, 1),
      new GridIndex(2, 0),
      new GridIndex(3, 1),
    ]
    expect(result).toEqual(expected)
  })

  it('get_neighbors with index on right edge returns 3 neighbors in CCW order', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(2, 3)

    const result = grid.get_neighbors(index)

    const expected = [new GridIndex(1, 3), new GridIndex(2, 2), new GridIndex(3, 3)]
    expect(result).toEqual(expected)
  })

  it('get_neighbors with index on bottom edge returns 3 neighbors in CCW order', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(3, 2)

    const result = grid.get_neighbors(index)

    const expected = [new GridIndex(3, 3), new GridIndex(2, 2), new GridIndex(3, 1)]
    expect(result).toEqual(expected)
  })

  it('get_neighbors with index in corner returns 2 neighbors in CCW order', () => {
    const grid = new Grid(4, 4)
    const index = new GridIndex(3, 0)

    const result = grid.get_neighbors(index)

    const expected = [
      // right
      new GridIndex(3, 1),
      // up
      new GridIndex(2, 0),
    ]
    expect(result).toEqual(expected)
  })

  describe('compute_layout', () => {
    it('computes a layout without spacing or margins', () => {
      const grid = new Grid(2, 2)
      const boundary = new Rect(Point2P.ORIGIN, new Direction2P(4, 4))
      const item_size = new Direction2P(2, 2)
      const margin = Direction2P.ZERO

      const [offset, stride] = grid.compute_layout(boundary, item_size, margin)

      const expected_offset = Point2P.ORIGIN
      const expected_stride = new Direction2P(2, 2)
      expect(offset).toBePoint2P(expected_offset)
      expect(stride).toBeDirection2P(expected_stride)
    })

    it('computes a layout with margins', () => {
      const grid = new Grid(2, 2)
      const boundary = new Rect(Point2P.ORIGIN, new Direction2P(8, 12))
      const item_size = new Direction2P(2, 2)
      const margin = new Direction2P(2, 4)

      const [offset, stride] = grid.compute_layout(boundary, item_size, margin)

      const expected_offset = new Point2P(2, 4)
      const expected_stride = new Direction2P(2, 2)
      expect(offset).toBePoint2P(expected_offset)
      expect(stride).toBeDirection2P(expected_stride)
    })

    it('computes a layout with spacing', () => {
      const grid = new Grid(2, 2)
      const boundary = new Rect(Point2P.ORIGIN, new Direction2P(8, 10))
      const item_size = new Direction2P(2, 2)
      const margin = Direction2P.ZERO

      const [offset, stride] = grid.compute_layout(boundary, item_size, margin)

      const expected_offset = Point2P.ORIGIN
      const expected_stride = new Direction2P(6, 8)
      expect(offset).toBePoint2P(expected_offset)
      expect(stride).toBeDirection2P(expected_stride)
    })

    it('computes a layout with spacing and margins', () => {
      const grid = new Grid(3, 3)
      const boundary = new Rect(Point2P.ORIGIN, new Direction2P(16, 8))
      const item_size = new Direction2P(2, 2)
      const margin = new Direction2P(4, 1)

      const [offset, stride] = grid.compute_layout(boundary, item_size, margin)

      const expected_offset = new Point2P(4, 1)
      const expected_stride = new Direction2P(3, 2)
      expect(offset).toBePoint2P(expected_offset)
      expect(stride).toBeDirection2P(expected_stride)
    })
  })
})
