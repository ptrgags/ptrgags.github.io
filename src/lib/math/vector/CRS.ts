export interface CRS<I, O> {
  offset(coords: I): O
  position(coords: I): O
}
