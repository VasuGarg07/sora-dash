#[compute]
#version 450
layout(local_size_x = 8, local_size_y = 8) in;
layout(set = 0, binding = 0) uniform sampler2D scene;
layout(set = 0, binding = 1) uniform sampler2D bloom_a;
layout(set = 0, binding = 2) uniform sampler2D bloom_b;
layout(set = 0, binding = 3) uniform sampler2D bloom_c;
layout(set = 0, binding = 4) uniform sampler2D bloom_d;
layout(set = 0, binding = 5) uniform sampler2D bloom_e;
layout(set = 0, binding = 6, rgba16f) uniform restrict writeonly image2D result;

void main() {
	ivec2 spot = ivec2(gl_GlobalInvocationID.xy);
	vec2 uv = (vec2(spot) + 0.5) / vec2(imageSize(result));
	vec3 bloom = textureLod(bloom_a, uv, 0.0).rgb + textureLod(bloom_b, uv, 0.0).rgb + textureLod(bloom_c, uv, 0.0).rgb + textureLod(bloom_d, uv, 0.0).rgb + textureLod(bloom_e, uv, 0.0).rgb;
	imageStore(result, spot, vec4(textureLod(scene, uv, 0.0).rgb + bloom * 0.6 * 3.0 * 0.28, 1.0));
}
