import type { MatcherResult, MatcherState } from 'vitest'
import { Even2P } from '../math/pga2d/Even2P.ts'
import { Odd2P } from '../math/pga2d/Odd2P.ts'
import { diff_float_property, diff_property } from './diff_properties.ts'
import { custom_equality_matcher } from './matchermaking.ts'
import { Point2P } from '../math/pga2d/Point2P.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { Line2P } from '../math/pga2d/Line2P.ts'
import { Versor2P } from '../math/pga2d/Versor2P.ts'

function diff_even_2p(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Even2P)) {
    diffs.push(`received is not an Even object: ${received}`)
    return diffs
  }

  diff_float_property(diffs, received, expected, 'scalar')
  diff_float_property(diffs, received, expected, 'yo')
  diff_float_property(diffs, received, expected, 'xo')
  diff_float_property(diffs, received, expected, 'xy')

  return diffs
}

function diff_odd_2p(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Odd2P)) {
    diffs.push(`received is not an Odd object: ${received}`)
    return diffs
  }

  diff_float_property(diffs, received, expected, 'x')
  diff_float_property(diffs, received, expected, 'y')
  diff_float_property(diffs, received, expected, 'o')
  diff_float_property(diffs, received, expected, 'xyo')

  return diffs
}

function diff_point_2p(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Point2P)) {
    diffs.push(`recieved is not a Point object: ${received}`)
    return diffs
  }

  diff_property(diffs, received, expected, 'is_direction')
  const r_bivec = received.bivec
  const e_bivec = (expected as Point2P).bivec
  diff_float_property(diffs, r_bivec, e_bivec, 'yo', 'x')
  diff_float_property(diffs, r_bivec, e_bivec, 'xo', '-y')
  diff_float_property(diffs, r_bivec, e_bivec, 'xy', 'weight')

  return diffs
}

export function diff_dir_2p(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Direction2P)) {
    diffs.push(`recieved is not a Direction object: ${received}`)
    return diffs
  }

  diff_property(diffs, received, expected, 'is_direction')
  const r_bivec = received.bivec
  const e_bivec = (expected as Direction2P).bivec
  diff_float_property(diffs, r_bivec, e_bivec, 'yo', 'x')
  diff_float_property(diffs, r_bivec, e_bivec, 'xo', '-y')
  diff_float_property(diffs, r_bivec, e_bivec, 'xy', 'weight')

  return diffs
}

function diff_line_2p(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Line2P)) {
    diffs.push(`recieved is not a Line object: ${received}`)
    return diffs
  }

  diff_property(diffs, received, expected, 'is_infinite')
  const r_vec = received.vec
  const e_vec = (expected as Line2P).vec
  diff_float_property(diffs, r_vec, e_vec, 'x')
  diff_float_property(diffs, r_vec, e_vec, 'y')
  diff_float_property(diffs, r_vec, e_vec, 'o')

  return diffs
}

function diff_versor_2p(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Versor2P)) {
    diffs.push(`recieved is not a Versor2P object: ${received}`)
    return diffs
  }

  // A versor is just a wrapper around an Even2P or Odd2P multivector, so compare
  // the underlying data based on the parity
  const expected_versor = expected as Versor2P
  if (expected_versor.versor instanceof Even2P) {
    diff_even_2p(diffs, received.versor, expected_versor.versor)
  } else {
    diff_odd_2p(diffs, received.versor, expected_versor.versor)
  }

  return diffs
}

export const PGA2_MATCHERS = {
  toBeEven2P(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Even2P, diff_even_2p, received, expected)
  },
  toBeOdd2P(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Odd2P, diff_odd_2p, received, expected)
  },
  toBePoint2P(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Point2P, diff_point_2p, received, expected)
  },
  toBeDirection2P(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Direction2P, diff_dir_2p, received, expected)
  },
  toBeLine2P(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Line2P, diff_line_2p, received, expected)
  },
  toBeVersor2P(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Versor2P, diff_versor_2p, received, expected)
  },
}
