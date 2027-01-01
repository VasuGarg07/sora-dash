#[compute]
#version 450
layout(local_size_x = 8, local_size_y = 8) in;
layout(set = 0, binding = 0) uniform sampler2D source;
layout(set = 0, binding = 1, rgba16f) uniform restrict writeonly image2D result;
layout(push_constant, std430) uniform Push {
	vec2 way;
	float radius;
	float kind;
	float stride;
	float cut;
	vec2 pad;
} push;

void main() {
	ivec2 spot = ivec2(gl_GlobalInvocationID.xy);
	vec2 size = vec2(imageSize(result)), uv = (vec2(spot) + 0.5) / size;
	vec3 sum = vec3(0.0);
	if (push.kind < 0.5) {
		vec3 color = clamp(textureLod(source, uv, 0.0).rgb, 0.0, 65504.0);
		sum = color * smoothstep(1.15, 1.16, dot(color, vec3(0.2126, 0.7152, 0.0722)));
	} else if (push.kind < 1.5) {
		float sigma = push.radius / 3.0, norm = 0.39894 / sigma;
		sum = textureLod(source, uv, 0.0).rgb * norm;
		for (float i = 1.0; i < push.radius; i += 2.0) {
			float a = norm * exp(-0.5 * i * i / (sigma * sigma)), b = i + 1.0 < push.radius ? norm * exp(-0.5 * (i + 1.0) * (i + 1.0) / (sigma * sigma)) : 0.0;
			vec2 shift = push.way / size * ((i * a + (i + 1.0) * b) / (a + b));
			sum += (textureLod(source, uv + shift, 0.0).rgb + textureLod(source, uv - shift, 0.0).rgb) * (a + b);
		}
	} else {
		float total = 0.0;
		for (int i = -7; i <= 7; i++) {
			float share = exp(-abs(float(i)) * 0.32);
			sum += clamp(textureLod(source, uv + vec2(float(i) * push.stride, 0.0), 0.0).rgb - push.cut, 0.0, 2.5) * share;
			total += share;
		}
		sum /= total;
	}
	imageStore(result, spot, vec4(sum, 1.0));
}
