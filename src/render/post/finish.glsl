#[compute]
#version 450
#include "shared.glslinc"
layout(local_size_x = 8, local_size_y = 8) in;
layout(set = 0, binding = 1) uniform sampler2D scene;
layout(set = 0, binding = 2) uniform sampler2D streak;
layout(set = 0, binding = 3, rgba16f) uniform restrict writeonly image2D result;

vec3 seen(vec2 uv) {
	vec3 color = textureLod(scene, flip(uv), 0.0).rgb;
	if (frame.lens > 0.01) color += textureLod(streak, flip(uv), 0.0).rgb * vec3(0.75, 0.9, 1.25) * frame.lens;
	return color;
}

vec3 aces(vec3 color) {
	const mat3 into = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
	const mat3 back = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
	color = into * (color * 1.3 / 0.6);
	color = (color * (color + 0.0245786) - 0.000090537) / (color * (0.983729 * color + 0.4329510) + 0.238081);
	return clamp(back * color, 0.0, 1.0);
}

void main() {
	ivec2 spot = ivec2(gl_GlobalInvocationID.xy);
	vec2 uv = flip((vec2(spot) + 0.5) / frame.size);
	vec2 away = uv - vec2(0.5, 0.58);
	float edge = smoothstep(0.3, 0.5, abs(away.x));
	vec2 pull = away * edge * (frame.rush * 0.026 + frame.impact * 0.12);
	vec3 color = vec3(0.0);
	if (edge > 0.0) {
		for (int i = 0; i < 8; i++) color += seen(uv - pull * float(i) / 7.0);
		color /= 8.0;
		vec2 split = away * edge * (frame.rush * 0.001 + frame.impact * 0.03);
		color.r = mix(color.r, seen(uv - pull * 0.5 + split).r, 0.6 * edge);
		color.b = mix(color.b, seen(uv - pull * 0.5 - split).b, 0.6 * edge);
	} else color = seen(uv);
	color = mix(color, vec3(0.03, 0.01, 0.1), smoothstep(0.45, 0.95, length(away)) * 0.5);
	color = pow(max(color, 0.0) / 0.18, vec3(frame.contrast)) * 0.18 * frame.tint;
	color = max(mix(vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), color, frame.saturation), 0.0);
	if (frame.fever > 0.001) {
		float angle = atan(away.y, away.x);
		float rays = 0.55 + 0.45 * sin(angle * 18.0 + frame.fever_time * 5.0) * sin(angle * 7.0 - frame.fever_time * 3.0);
		vec3 aura = mix(vec3(1.0, 0.25, 0.55), vec3(1.0, 0.75, 0.2), 0.5 + 0.5 * sin(angle * 3.0 + frame.fever_time * 4.0));
		color += aura * rays * smoothstep(0.3, 0.75, length(away)) * frame.fever * 0.75;
	}
	imageStore(result, spot, vec4(aces(color), 1.0));
}
