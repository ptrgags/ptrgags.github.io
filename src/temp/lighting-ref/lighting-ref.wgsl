
struct Interpolated {
    @builtin(position) position: vec4f,
    @location(1) normal: vec3f
}

const ASPECT_RATIO = 1.0;

@vertex
fn vertex_main(input: VertexInput) -> Interpolated {
    var output: Interpolated;

    let frequency = 0.2;
    let angle = u_frame.time * 2.0 * PI * frequency;
    let model = scale(vec3f(2.0));

    let eye = vec3f(2, 2, 2);
    let origin = vec3f(0, 0, 0);
    let camera = look_at(eye, origin);

    

    let view = make_view(camera);
    let inv_view = make_inv_view(camera);

    let frustum = make_ortho_frustum(4, ASPECT_RATIO, 0, 10);
    let projection = make_ortho_matrix(frustum);
    output.position = projection * view * model *  vec4(input.position, 1.0);
    
    output.normal = input.normal;
    return output;
}

const LIGHT_DIRECTIONS = array(
    // FACES -----------------------
    // top face (+z)
    vec3f(0, 0, 1),
    // Front face (+x)
    vec3f(1, 0, 0),

    // EDGES -----------------------
    // top left edge (-y +z)
    normalize(vec3f(0, -1, 1)),
    // top front edge (+x +z)
    normalize(vec3f(1, 0, 1)),
    // Front edge (+x +y)
    normalize(vec3f(1, 1, 0)),
    // left edge (+x -y)
    normalize(vec3f(1, -1, 0)),
    // bottom left edge (+x -z)
    normalize(vec3f(1, 0, -1)),

    // CORNERS ---------------------
    // front corner (+x +y +z)
    normalize(vec3f(1, 1, 1)),
    // left corner (+x -y +z)
    normalize(vec3f(1, -1, 1)),
    // top corner (-x -y +z)
    normalize(vec3f(-1, -1, 1)),
    // bottom left corner (+x -y -z)
    normalize(vec3f(1, -1, -1)),
    // bottom corner (+x +y -z)
    normalize(vec3f(1, 1, -1)),

);

// Based on _Artists' Master Series: Color and Light_ by Charlie Pickard et al.
// this is a 5-step exponential value scale.
fn value_scale(cos_theta: f32) -> f32 {
    if (cos_theta <= 0.0) {
        return 0.0;
    }

    if (cos_theta <= 0.25) {
        return 1.0/2.0;
    }

    if (cos_theta <= 0.5) {
        return 3.0/4.0;
    }

    if (cos_theta <= 0.75) {
        return 7.0/8.0;
    }

    return 1.0;
}

fn value_scale_lin(cos_theta: f32) -> f32 {
    if (cos_theta <= 0.0) {
        return 0.0;
    }

    if (cos_theta <= 0.25) {
        return 0.25;
    }

    if (cos_theta <= 0.5) {
        return 0.5;
    }

    if (cos_theta <= 0.75) {
        return 0.75;
    }

    return 1.0;
}

@fragment
fn fragment_main(input: Interpolated) -> @location(0) vec4f {
    let normal = normalize(input.normal);

    let light_index = u32(get_analog(0));
    let light = LIGHT_DIRECTIONS[light_index];

    let cos_theta = dot(normal, light);

    const BASE_COLOR = vec3f(0.9, 0.9, 0.9); //vec3f(1.0, 0.5, 0.0);
    
    let value_exp = value_scale(cos_theta);

    // Compare linear vs exponential value scales (the book talks about this)
    //let value_lin = value_scale_lin(cos_theta);
    //let compare = BASE_COLOR * select(value_exp, value_lin, input.position.x > 250);

    let color = BASE_COLOR * value_exp;
    return vec4f(color, 1.0);
}
