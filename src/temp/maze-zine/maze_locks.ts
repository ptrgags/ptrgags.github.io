import { FrequencyDistribution } from '../../lib/data_structures/FrequencyDistribution.ts'
import { Grid, type GridIndex } from '../../lib/data_structures/Grid.ts'
import { by_pairs } from '../../lib/iteration/by_pairs.ts'
import { take } from '../../lib/iteration/take.ts'
import type { Index2D } from '../../lib/math/Index2D.ts'
import { Random } from '../../lib/math/Random.ts'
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

export function get_key_path(branches: Grid<MazeBranchCell>, start: GridIndex): GridIndex[] {
  let current_index = start
  let current = branches.get(current_index)
  const path = [current_index]

  while (current.parent) {
    current_index = current.parent
    current = branches.get(current_index)
    path.push(current_index)

    if (current.on_solution_path) {
      break
    }
  }

  return path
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

/**
 * Put the key in a branch at a random leaf
 * @param branches Data structure with branch data
 * @param branch The branch we want to put the key in
 * @returns the cell index where the key will go
 */
function place_key(branches: Grid<MazeBranchCell>, branch: number): GridIndex {
  const has_children = new Set<number>()

  const candidates: GridIndex[] = []

  branches.for_each((index, cell) => {
    // the key must go in the selected branch, and not on the solution path.
    if (cell.branch !== branch || cell.on_solution_path) {
      return
    }
    candidates.push(index)

    // Unfortunately, we only have a parent pointer, so each cell points
    // at the parent
    if (cell.parent) {
      has_children.add(branches.hash(cell.parent))
    }
  })

  const leaf_candidates = candidates.filter((x) => {
    const hash = branches.hash(x)
    return !has_children.has(hash)
  })

  return Random.rand_choice(leaf_candidates)
}

export function place_locks_keys(
  branches: Grid<MazeBranchCell>,
  num_keys: number,
  exit: GridIndex,
  min_branch_size: number,
): LockAndKey[] {
  // Count up how many cells per branch
  const branch_sizes = new FrequencyDistribution<number>()
  branches.for_each((_, cell) => {
    branch_sizes.count(cell.branch)
  })

  // find branches with many cells, these are good spots to bury the keys
  const large_enough = branch_sizes.frequencies.filter(([, count]) => count > min_branch_size)
  const key_regions_by_size = take(num_keys, large_enough)
    .map(([x]) => x)
    .toArray()
  const key_regions_ordered = key_regions_by_size.toSorted((a, b) => a - b)
  const solution_path = get_path(branches, exit).reverse()

  const result: LockAndKey[] = []

  if (key_regions_ordered.length === 0) {
    console.warn('could not find a place to put keys')
    return result
  }

  // if key is in branch k, then the lock can go anywhere on the solution path > k.
  // To make a linear progression, we'll put the lock in [k + 1, next_key] except for the
  // last one which will go in [k+1, depth(exit)] so long as these intervals are non-empty.
  for (const [key_branch, next_key_branch] of by_pairs(key_regions_ordered)) {
    const min_lock = key_branch + 1
    const max_lock = next_key_branch
    if (min_lock > max_lock) {
      console.warn(min_lock, max_lock, 'empty interval, skipping')
      continue
    }

    // this will be a valid key & lock, so now we need to randomly place them.
    const lock_depth = Random.rand_int(min_lock, max_lock + 1)

    const lock_and_key: LockAndKey = {
      key: place_key(branches, key_branch),
      lock: solution_path[lock_depth],
    }
    result.push(lock_and_key)
  }

  // Handle the last key
  const key_branch = key_regions_ordered[key_regions_ordered.length - 1]
  const min_lock = key_branch + 1
  const exit_depth = solution_path.length - 1
  const max_lock = exit_depth
  if (min_lock > max_lock) {
    console.warn(min_lock, max_lock, 'empty interval, skipping')
    return result
  }

  const lock_depth = Random.rand_int(min_lock, max_lock + 1)
  result.push({
    key: place_key(branches, key_branch),
    lock: solution_path[lock_depth],
  })

  return result
}
