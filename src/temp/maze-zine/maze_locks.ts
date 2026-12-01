import { Grid, type GridIndex } from '../../lib/data_structures/Grid.ts'
import { get_path, type SolutionCell } from '../../lib/maze/solve_maze.ts'

export interface MazeBranchCell {
  on_solution_path: boolean
  branch: number
  parent: GridIndex | undefined
}

export function mark_branches(solution: Grid<SolutionCell>, exit: GridIndex): Grid<MazeBranchCell> {
  const branches = new Grid<MazeBranchCell>(solution.rows, solution.cols)
  branches.fill((index) => {
    return {
      on_solution_path: false,
      branch: -1,
      parent: solution.get(index).parent,
    }
  })

  // First, mark the solution path
  get_path(solution, exit).forEach((index) => {
    const cell = branches.get(index)
    cell.on_solution_path = true
    cell.branch = solution.get(index).depth
  })

  return branches
}
