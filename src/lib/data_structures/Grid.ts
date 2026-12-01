import type { Index2D } from '../math/Index2D.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { Point2P } from '../math/pga2d/Point2P.ts'
import type { Dimensionlike } from '../primitives/Dimensionlike.ts'
import type { Rect } from '../primitives/Rect.ts'
import { CardinalDirection } from './CardinalDirection.ts'

/**
 * Iterate over a 2D range of values, performing an action at each step.
 * This is useful for drawing graphics arranged in a grid even if there's no
 * data that needs to be stored.
 *
 * The range is iterated over in row-major order.
 * @param {number} rows How many rows to iterate over
 * @param {number} cols How many columns to iterate over
 * @param {function(number, number): void} callback The action to perform at cell (i, j)
 */
export function griderator(
  rows: number,
  cols: number,
  callback: (arg0: number, arg1: number) => void,
) {
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      callback(i, j)
    }
  }
}

/**
 * 2D index (i, j) into a Grid.
 * The naming convention assumes row-major order as this is sketchlib for 2D
 * arrays.
 */
export class GridIndex implements Index2D {
  i: number
  j: number

  /**
   * Constructor
   * @param {number} i The first index, usually the row
   * @param {number} j The second index, usually the column
   */
  constructor(i: number, j: number) {
    this.i = i
    this.j = j
  }

  /**
   * Get the coordinates of the left neighbor
   * @returns {GridIndex | undefined} The left neighbor, or undefined if at the edge of the grid
   */
  left(): GridIndex | undefined {
    if (this.j === 0) {
      return undefined
    }

    return new GridIndex(this.i, this.j - 1)
  }

  /**
   * Get the coordinates of the neighbor to the right
   * @returns {GridIndex} The neighbor to the right
   */
  right(): GridIndex {
    return new GridIndex(this.i, this.j + 1)
  }

  /**
   * Get the coordinates of the neighbor one row above
   * @returns {GridIndex | undefined} The upwards neighbor, or undefined if at the edge of the grid
   */
  up(): GridIndex | undefined {
    if (this.i === 0) {
      return undefined
    }

    return new GridIndex(this.i - 1, this.j)
  }

  /**
   * Get the coordinates of the neighbor one row below
   * @returns {GridIndex} The downwards neighbor
   */
  down(): GridIndex {
    return new GridIndex(this.i + 1, this.j)
  }

  /**
   * Compute the direction to a neighboring cell.
   * @param {GridIndex} other Another cell
   * @returns {CardinalDirection|undefined} If the cell neighbors this one, the grid direction is returned. Else undefined is returned to indicate not adjacent.
   */
  direction_to(other: GridIndex): CardinalDirection | undefined {
    const { i: ai, j: aj } = this
    const { i: bi, j: bj } = other

    const di = bi - ai
    const dj = bj - aj

    if (dj === 1 && di === 0) {
      return CardinalDirection.RIGHT
    }

    if (dj === -1 && di === 0) {
      return CardinalDirection.LEFT
    }

    if (dj === 0 && di === 1) {
      return CardinalDirection.DOWN
    }

    if (dj === 0 && di === -1) {
      return CardinalDirection.UP
    }

    return undefined
  }

  adj_direction(other: GridIndex): CardinalDirection {
    const dir = this.direction_to(other)
    if (dir === undefined) {
      throw new Error('other index must be adjacent to this')
    }

    return dir
  }

  /**
   * Convert an index (assumed to be row-major) to a point in the world
   * @param {Point2P} offset The offset in units of the world as a Point2P
   * @param {Direction2P} stride A Direction2P for the stride
   * @returns {Point2P} A point in the world
   */
  to_world(offset: Point2P, stride: Direction2P): Point2P {
    const { i, j } = this
    const { x, y } = offset
    const { x: dx, y: dy } = stride
    return new Point2P(x + j * dx, y + i * dy)
  }
}

export interface VerticalEdge {
  left?: GridIndex
  right?: GridIndex
}
export interface HorizontalEdge {
  above?: GridIndex
  below?: GridIndex
}

/**
 * 2D array of values. It is indexed by Index2D objects rather than
 * an integer index.
 */
export class Grid<T> {
  rows: number
  cols: number
  values: T[]
  /**
   *
   * @param {number} rows
   * @param {number} cols
   */
  constructor(rows: number, cols: number) {
    this.rows = rows
    this.cols = cols
    // Preallocate the array
    this.values = new Array(rows * cols)
  }

  /**
   * @returns {Generator<T>}
   */
  *[Symbol.iterator](): Generator<T> {
    yield* this.values
  }

  *iter_vertical_edges(): Generator<VerticalEdge> {
    for (let i = 0; i < this.rows; i++) {
      yield { right: new GridIndex(i, 0) }

      for (let j = 1; j < this.cols; j++) {
        yield {
          left: new GridIndex(i, j - 1),
          right: new GridIndex(i, j),
        }
      }
      yield { left: new GridIndex(i, this.cols - 1) }
    }
  }

  *iter_horizontal_edges(): Generator<HorizontalEdge> {
    for (let j = 0; j < this.cols; j++) {
      yield { below: new GridIndex(0, j) }

      for (let i = 1; i < this.rows; i++) {
        yield {
          above: new GridIndex(i - 1, j),
          below: new GridIndex(i, j),
        }
      }
      yield { above: new GridIndex(this.rows - 1, j) }
    }
  }

  entries() {
    return this.values.entries()
  }

  /**
   * Fill the grid by applying a callback function at every grid cell.
   * @param {function(GridIndex): T} callback A function that takes an index and
   * computes the value to store at that point in the grid.
   */
  fill(callback: (arg0: GridIndex) => T) {
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        this.values[i * this.cols + j] = callback(new GridIndex(i, j))
      }
    }
  }

  /**
   * Call a function at each cell of the grid
   * @param {function(GridIndex, T): void} callback A function to call with the given index and cell value
   */
  for_each(callback: (arg0: GridIndex, arg1: T) => void) {
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        const index = new GridIndex(i, j)
        callback(index, this.get(index))
      }
    }
  }

  /**
   * Iterate over the grid, and produce a new grid of the same size by
   * calling a function at each cell
   * @template U
   * @param {function(GridIndex, T): U} callback A function that takes an index and the current value and computes a corresponding value in the new grid
   * @returns {Grid<U>} A new grid
   */
  map<U>(callback: (arg0: GridIndex, arg1: T) => U): Grid<U> {
    const result: Grid<U> = new Grid(this.rows, this.cols)
    result.fill((index) => callback(index, this.get(index)))
    return result
  }

  /**
   * Perform an Array.reduce over the underlying values. Values are accumulated in row-major order
   * @template U
   * @param callback a function that takes the accumulator and the current value and returns the new accumulator
   * @param start The start value (always required because otherwise U would have to equal T)
   * @returns The reduced values
   */
  reduce<U>(callback: (acc: U, x: T) => U, start: U): U {
    return this.values.reduce(callback, start)
  }

  /**
   * Like map, but return an Array instead of a grid
   * @template U
   * @param {function(GridIndex, T): U} callback  A function that takes the index and current value and computes a new value
   * @returns {Array<U>} an array of computed values, flattened in row-major order
   */
  map_array<U>(callback: (arg0: GridIndex, arg1: T) => U): Array<U> {
    const result = new Array(this.rows * this.cols)
    for (let i = 0; i < this.rows; i++) {
      for (let j = 0; j < this.cols; j++) {
        const index = new GridIndex(i, j)
        result[i * this.cols + j] = callback(index, this.get(index))
      }
    }
    return result
  }

  /**
   * Get the number of entries in the underlying array. This is equal to
   * this.rows * this.cols
   * @return {Number} The number of entries in the grid
   */
  get length(): number {
    return this.values.length
  }

  set(index: GridIndex, value: T) {
    const i = this.hash(index)
    if (i >= this.values.length) {
      throw new Error('index out of bounds')
    }
    this.values[i] = value
  }

  get(index: GridIndex): T {
    const i = this.hash(index)
    if (i >= this.values.length) {
      throw new Error('index out of bounds')
    }
    return this.values[i]
  }

  hash(index: GridIndex): number {
    const { i, j } = index
    return i * this.cols + j
  }

  /**
   * Get the right neighbor of an index, performing bounds checking
   * @param {GridIndex} index The index to check
   * @returns {GridIndex | undefined} The right neighbor, or undefined if at the
   * edge of the grid
   */
  right(index: GridIndex): GridIndex | undefined {
    if (index.j >= this.cols - 1) {
      return undefined
    }

    return index.right()
  }

  /**
   * Get the neighbor one row below, performing bounds checking.
   * @param {GridIndex} index the index to check
   * @returns {GridIndex | undefined} The downwards neighbor, or undefined if at
   * the edge of the grid
   */
  down(index: GridIndex): GridIndex | undefined {
    if (index.i >= this.rows - 1) {
      return undefined
    }

    return index.down()
  }

  /**
   * Get a neighbor from the grid.
   * @param {GridIndex} index the index to check
   * @param {CardinalDirection} direction The direction to the adjacent cell
   * @returns {GridIndex | undefined} The neighbor, or undefined if at the edge
   * of the grid.
   */
  get_neighbor(index: GridIndex, direction: CardinalDirection): GridIndex | undefined {
    switch (direction) {
      case CardinalDirection.RIGHT:
        return this.right(index)
      case CardinalDirection.UP:
        return index.up()
      case CardinalDirection.LEFT:
        return index.left()
      case CardinalDirection.DOWN:
        return this.down(index)
    }
  }

  /**
   * Check if an index is in the bounds of the grid
   * @param {GridIndex} index The index to check
   * @returns {boolean} true if the index is in bounds
   */
  in_bounds(index: GridIndex): boolean {
    const { i, j } = index

    return i >= 0 && i < this.rows && j >= 0 && j < this.cols
  }

  /**
   * Get neighbor indices that are in bounds. Results are returned in
   * counterclockwise order starting from the right.
   * @param {GridIndex} index The current cell index
   * @returns {GridIndex[]} List of all in-bounds neighbors accessible from this cell.
   */
  get_neighbors(index: GridIndex): GridIndex[] {
    return [this.right(index), index.up(), index.left(), this.down(index)]
      .filter((x) => x !== undefined)
      .filter((x) => this.in_bounds(x))
  }

  /**
   * Evenly space items of item_size within the bounding rectangle according
   * to the number of rows/columns in this grid.
   * @param {Rect} boundary The bounding rectangle
   * @param {Direction2P} item_size The size of each item as a Direction2P
   * @param {Direction2P} margin How much space to leave around the x or y direction (note that this will be doubled). Any remaining space will be used as padding
   * @return {[Point2P, Direction2P]} [offset, stride] The computed offset and stride
   */
  compute_layout(
    boundary: Rect,
    item_size: Direction2P,
    margin: Direction2P,
  ): [Point2P, Direction2P] {
    // If we arranged the items as tightly as possible, how big would this
    // rectangle be?
    const total_item_space = new Direction2P(item_size.x * this.cols, item_size.y * this.rows)
    const remaining_space = boundary.dimensions.sub(total_item_space)
    const padding = remaining_space.sub(margin.scale(2))

    const padding_size = new Direction2P(padding.x / (this.cols - 1), padding.y / (this.rows - 1))

    const offset = boundary.position.add(margin)
    const stride = item_size.add(padding_size)
    return [offset, stride]
  }

  subgrid(start_cell: GridIndex, dimensions: Dimensionlike): Grid<T> {
    const result = new Grid<T>(dimensions.height, dimensions.width)
    result.fill((index) => {
      const { i, j } = index
      return this.get(new GridIndex(start_cell.i + i, start_cell.j + j))
    })
    return result
  }
}
