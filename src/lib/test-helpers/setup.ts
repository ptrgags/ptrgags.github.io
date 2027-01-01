import { expect } from 'vitest'
import { PGA2_MATCHERS } from './pga2_matchers.ts'
import { GEOMETRY_MATCHERS } from './geometry_matchers.ts'
import { CGA_MATCHERS } from './cga_matchers.ts'
import { COMPLEX_MATCHERS } from './complex_matchers.ts'
import { MESH_MATCHERS } from './mesh_matchers.ts'
import { VECTOR_MATCHERS } from './vec_matchers.ts'
import { PGA3_MATCHERS } from './pga3_matchers.ts'
import { MATRIX_MATCHERS } from './matrix_matchers.ts'

expect.extend(VECTOR_MATCHERS)
expect.extend(MATRIX_MATCHERS)
expect.extend(PGA2_MATCHERS)
expect.extend(PGA3_MATCHERS)
expect.extend(CGA_MATCHERS)
expect.extend(GEOMETRY_MATCHERS)
expect.extend(COMPLEX_MATCHERS)
expect.extend(MESH_MATCHERS)
