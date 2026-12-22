import type { Style } from '../styling/Style.ts'
import type { TextStyle } from '../styling/TextStyle.ts'
import type { BezierCurve } from './BezierCurve.ts'
import type { Circle } from './Circle.ts'
import type { LineSegment } from './LineSegment.ts'
import type { Rect } from './Rect.ts'
import type { Vec2 } from '../math/vector/Vec2.ts'

/**
 * Generic 2D graphics drawing library
 *
 * Coordinates are always specified y-down in pixels. Implementations
 */
export interface DrawingLibrary {
  /**
   * Draw the specified circle
   */
  circle(circ: Circle): void

  /**
   * Draw a circular arc
   * @param cx x-coordinate of circle center
   * @param cy y-coordinate of circle center
   * @param radius Radius of circle
   * @param angle1 First angle
   * @param angle2 Second angle
   * @param orientation Direction from angle1 to angle2
   */
  arc(
    cx: number,
    cy: number,
    radius: number,
    angle1: number,
    angle2: number,
    orientation: 1 | -1,
  ): void

  /**
   * Draw a line segment
   * @param x1 x-coordinate of first point
   * @param x2 y-coordinate of first point
   * @param y1 x-coordinate of second point
   * @param y2 y-coordinate of second point
   */
  segment(x1: number, y1: number, x2: number, y2: number): void

  /**
   * Draw many line segments at once
   * @param vertices vertices
   * @param closed If true, draw a final line segment from end to start. This makes a closed polygon
   */
  polyline(vertices: Vec2[], closed: boolean): void

  /**
   * Draw a single bezier curve
   * @param a Start point
   * @param b Tangent point for start
   * @param c Tangent point for end
   * @param d End
   */
  bezier(a: Vec2, b: Vec2, c: Vec2, d: Vec2): void

  /**
   * Draw a path
   * @param parts Line segments and bezier curves.
   * @param closed If true, the path will be closed with a straight line
   */
  path(parts: (LineSegment | BezierCurve)[], closed: boolean): void

  /**
   * Draw a rectangle
   * @param x x-coordinate of top left corner
   * @param y y-coordinate of top left corner
   * @param width width
   * @param height height
   */
  rect(x: number, y: number, width: number, height: number): void

  /**
   * Draw text at (x, y). The interpretation of the coordinates
   * depends on the text style, but defaults to top left
   * @param value The text to display
   * @param x x-coordinate of the text
   * @param y y-coordinate of the text
   */
  text(value: string, x: number, y: number): void

  /**
   * Apply 2D styling, this includes stroke color, stroke width, and fill
   * color.
   * @param style The style to apply
   */
  begin_style(style: Style): void

  /**
   * Stop applying a style (for drawing libraries that need to do some cleanup)
   */
  end_style(): void

  /**
   * Apply text styling, including font size and alignment
   * @param text_style The style to apply
   */
  begin_text_style(text_style: TextStyle): void

  /**
   * Stop applying text styling
   */
  end_text_style(): void

  /**
   * Start applying a Rigid transformation.
   * @param translation_x x-coordinate of translation
   * @param translation_y y-coordinate of translation
   * @param rotation Angle of rotation in radians
   * @param flip_y If true, flip the y-coordinate
   */
  begin_xform_rigid(
    translation_x: number,
    translation_y: number,
    rotation: number,
    flip_y: boolean,
  ): void

  /**
   * Finish applying the most recent transformation
   */
  end_xform(): void

  /**
   * Draw a selected image to the screen at position
   * @param image_id the id of the image to draw
   * @param position the position on the screen to draw it
   */
  image(image_id: string, position: Vec2): void

  /**
   * Draw a sub-frame of an image src_rect to the specified position. No
   * The result is the same size as src_rect.dimensions in pixels
   * @param image_id The image id
   * @param src_rect The rectangle indicating the sub-image
   * @param position The point on the screen to draw the image
   */
  image_frame(image_id: string, src_rect: Rect, position: Vec2): void
}
