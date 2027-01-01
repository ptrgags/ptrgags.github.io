import 'vitest'

declare module 'vitest' {
  interface Matchers<R, T> {
    // Vector types
    toBeVec2: (expected: T) => R
    toBeVec3: (expected: T) => R

    // Matrix Types
    toBeMatrix2: (expected: T) => R
    toBeMatrix3: (expected: T) => R
    toBeMatrix4: (expected: T) => R

    // Geometry matchers
    toBeCircle: (expected: T) => R
    toBeLineSegment: (expected: T) => R
    toBeRect: (expected: T) => R
    toBeRigid: (expected: T) => R
    toBeSimilarity: (expected: T) => R
    toBeBezier: (expected: T) => R

    // 2D Projective Geometric Algebra matchers
    toBeEven2P: (expected: T) => R
    toBeOdd2P: (expected: T) => R
    toBePoint2P: (expected: T) => R
    toBeDirection2P: (expected: T) => R
    toBeLine2P: (expected: T) => R
    toBeVersor2P: (expected: T) => R

    // 3D Projective Geometric Algebra matchers
    toBeEven3P: (expected: T) => R
    toBeOdd3P: (expected: T) => R
    toBePoint3P: (expected: T) => R
    toBeDirection3P: (expected: T) => R
    toBeLine3P: (expected: T) => R
    toBePlane3P: (expected: T) => R
    toBeHorizon3P: (expected: T) => R

    // 2D Conformal Geometric Algebra matchers
    toBeEven2C: (expected: T) => R
    toBeOdd2C: (expected: T) => R

    // Complex number matchers
    toBeComplex: (expected: T) => R

    // 3D mesh matchers
    toBeMesh: (expected: T) => R
  }
}
