import { Color } from '../styling/Color.ts'
import type { Oklch } from '../styling/Oklch.ts'
import { to_srgb } from '../styling/to_srgb.ts'
import type { BindGroup } from './BindGroup'

export type RenderCallback = (pass: GPURenderPassEncoder) => void

export interface RenderPipelineOptions {
  clear_color?: Color | Oklch | string
}

export class RenderPipeline {
  render_pipeline?: GPURenderPipeline
  bind_group?: BindGroup
  clear_color: Color

  constructor(options: RenderPipelineOptions = {}) {
    this.clear_color = options.clear_color ? to_srgb(options.clear_color) : Color.BLACK
  }

  async create(
    device: GPUDevice,
    vertex_state: GPUVertexState,
    fragment_state: GPUFragmentState,
    bind_group: BindGroup,
  ) {
    if (!bind_group.layout) {
      throw new Error('did you forget to call bind_group.create()?')
    }

    // For now this is constant, but it depends on the bind groups needed
    // for the shader
    const pipeline_layout = device.createPipelineLayout({
      bindGroupLayouts: [bind_group.layout],
    })

    // Most of the time I render as triangles. This may change
    const primitive_triangles: GPUPrimitiveState = {
      topology: 'triangle-list',
      frontFace: 'ccw',
      cullMode: 'back',
    }

    this.render_pipeline = await device.createRenderPipelineAsync({
      layout: pipeline_layout,
      vertex: vertex_state,
      fragment: fragment_state,
      primitive: primitive_triangles,
      // I'm not currently using these, so leave them alone for now.
      multisample: {},
      depthStencil: undefined,
    })
  }

  render(
    encoder: GPUCommandEncoder,
    context: GPUCanvasContext,
    bind_group: BindGroup,
    callback: RenderCallback,
  ) {
    // Pipeline not ready yet
    if (!this.render_pipeline) {
      return
    }

    const { r, g, b, a } = this.clear_color

    const pass_description: GPURenderPassDescriptor = {
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          loadOp: 'clear',
          storeOp: 'store',
          clearValue: [r / 255, g / 255, b / 255, a / 255],
        },
      ],
    }

    const render_pass = encoder.beginRenderPass(pass_description)
    render_pass.setPipeline(this.render_pipeline)
    bind_group.attach(0, render_pass)
    callback(render_pass)
    render_pass.end()
  }
}
