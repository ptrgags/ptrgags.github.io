import { Grid, type GridIndex } from '../data_structures/Grid.ts'
import { GridDFSTraversal } from '../data_structures/GridDFSTraversal.ts'
import { DFS } from './DFS.ts'
import type { DFSTraversal } from './DFSTraversal.ts'
import type { MazeCell } from './RandomDFSMaze.ts'

class SingleSourceTraversal implements DFSTraversal<GridIndex, number> {
  source: GridIndex
  grid: Grid<MazeCell>
  grid_traversal: GridDFSTraversal<MazeCell>
  constructor(grid: Grid<MazeCell>, source: GridIndex) {
    this.grid = grid
    this.grid_traversal = new GridDFSTraversal(grid)
    this.source = source
  }

  get_vertex_count(): number {
    return this.grid_traversal.get_vertex_count()
  }

  hash(index: GridIndex): number {
    return this.grid_traversal.hash(index)
  }

  pick_start(visited_set: Set<number>): GridIndex | undefined {
    if (visited_set.has(this.hash(this.source))) {
      return undefined
    }

    return this.source
  }

  get_neighbors(index: GridIndex): GridIndex[] {
    const neighbors_in_bounds = this.grid_traversal.get_neighbors(index)
    const current = this.grid.get(index)

    // Get neighbors that are connected to current
    return neighbors_in_bounds.filter((x) => {
      const direction = index.adj_direction(x)
      return current.is_connected(direction)
    })
  }

  order_neighbors(neighbor_indices: GridIndex[]): GridIndex[] {
    // order isn't important here
    return neighbor_indices
  }
}

export interface SolutionCell {
  // parent cell. undefined for the parent cell
  parent: GridIndex | undefined
  // how many steps to reach the entrance along the shortest path
  depth: number
}

/**
 * Use DFS to solve the maze
 * @param maze
 * @param entrance
 * @returns
 */
export function solve_maze(maze: Grid<MazeCell>, entrance: GridIndex): Grid<SolutionCell> {
  const traversal = new SingleSourceTraversal(maze, entrance)
  const dfs = new DFS(traversal)

  const solution = new Grid<SolutionCell>(maze.rows, maze.cols)
  dfs.dfs_tree(entrance, (path) => {
    const current_index = path[path.length - 1]
    const depth = path.length - 1
    if (depth === 0) {
      solution.set(current_index, {
        parent: undefined,
        depth: 0,
      })
    } else {
      const parent_index = path[path.length - 2]
      solution.set(current_index, {
        parent: parent_index,
        depth,
      })
    }
  })

  return solution
}

interface CellWithParent {
  parent: GridIndex | undefined
}

/**
 * Get the path from the entrance to the desired cell
 * @param solution The solution (see solve_maze())
 * @param destination The desired destination from the entrance
 * @returns path [entrance, cell1, cell2, ..., cellk, destination]
 */
export function get_path(solution: Grid<CellWithParent>, destination: GridIndex): GridIndex[] {
  let current_index = destination
  let current = solution.get(current_index)
  const path = [current_index]

  while (current.parent) {
    current_index = current.parent
    current = solution.get(current_index)
    path.push(current_index)
  }

  return path
}
