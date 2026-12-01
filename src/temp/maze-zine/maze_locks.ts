import { FrequencyDistribution } from '../../lib/data_structures/FrequencyDistribution.ts'
import { Grid, type GridIndex } from '../../lib/data_structures/Grid.ts'
import { take } from '../../lib/iteration/take.ts'
import { get_path, type SolutionCell } from '../../lib/maze/solve_maze.ts'

export interface MazeBranchCell {
  on_solution_path: boolean
  branch: number
  parent: GridIndex | undefined
}

function find_branch(branches: Grid<MazeBranchCell>, current: GridIndex): number {
  const cell = branches.get(current)
  if (cell.branch !== -1) {
    return cell.branch
  }

  if (!cell.parent) {
    throw new Error('find_branch called on entrance cell')
  }
  return find_branch(branches, cell.parent)
}

function mark_path(branches: Grid<MazeBranchCell>, start: GridIndex, branch_number: number) {
  const cell = branches.get(start)
  if (cell.branch !== -1) {
    return
  }

  cell.branch = branch_number
  if (cell.parent) {
    mark_path(branches, cell.parent, branch_number)
  }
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

  // now iterate over the grid
  branches.for_each((index, cell) => {
    if (cell.branch !== -1) {
      // we've already visited this cell, skip it!
      return
    }

    // follow the path backwards until we find the branch number on the
    // solution path
    const branch_number = find_branch(branches, index)

    // now trace the path a second time, marking the number in every cell
    // so we don't have to repeat work in future iterations.
    mark_path(branches, index, branch_number)
  })

  return branches
}

export interface LockAndKey {
  lock: GridIndex
  key: GridIndex
}

const MIN_BRANCH_SIZE = 16

export function place_locks_keys(
  branches: Grid<MazeBranchCell>,
  num_keys: number,
  exit: GridIndex,
): LockAndKey[] {
  const max_depth = branches.get(exit).branch

  const branch_sizes = new FrequencyDistribution<number>()
  branches.for_each((_, cell) => {
    branch_sizes.count(cell.branch)
  })

  const candidates = take(
    num_keys,
    branch_sizes.frequencies.filter(([, count]) => count > MIN_BRANCH_SIZE),
  )
    .map(([x]) => x)
    .toArray()

  console.log(candidates)

  return []
}
