shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"
#include "noise.gdshaderinc"

float koi(vec2 p, float bend) {
	p.x += sin(p.y * 7.0 + bend) * 0.035 * (1.0 - smoothstep(-0.4, 0.2, p.y));
	float body = length(vec2(p.x * 3.6, p.y + max(0.0, -p.y) * 0.1)) - 0.27;
	float tail = max(abs(p.x) - (-0.2 - p.y) * 0.65, abs(p.y + 0.3) - 0.1);
	float fins = length((vec2(abs(p.x), p.y) - vec2(0.09, 0.08)) * vec2(1.0, 2.0)) - 0.07;
	return min(min(body, tail), fins);
}

void fragment() {
	vec2 p = UV * vec2(2.6, 8.0);
	float shimmer = noise(p * 2.6 + city_time * 0.35) + noise(p * 5.0 - city_time * 0.5);
	vec3 color = mix(vec3(0.008, 0.035, 0.04), vec3(0.025, 0.09, 0.075), noise(p * 0.9)) * day_level * day_level;
	for (int i = 0; i < 6; i++) {
		float n = float(i), side = mod(n, 2.0) * 2.0 - 1.0;
		float turn = city_time * (0.32 + n * 0.03) * side + n * 2.4;
		vec2 reach = vec2(0.75, 0.9);
		vec2 q = p - vec2(1.3, 1.4 + n * 1.05) - vec2(cos(turn), sin(turn)) * reach;
		if (dot(q, q) > 0.5) continue;
		vec2 way = normalize(vec2(-sin(turn) * reach.x, cos(turn) * reach.y)) * side;
		q = vec2(dot(q, vec2(way.y, -way.x)), dot(q, way)) / 1.35;
		color *= 0.5 + 0.5 * smoothstep(-0.05, 0.05, koi(q + vec2(0.06, 0.05), city_time * 6.0 + n));
		float patches = smoothstep(0.42, 0.52, noise(q * 6.0 + n * 9.0));
		vec3 skin = mix(vec3(1.0, 0.93, 0.85), mod(n, 3.0) < 1.0 ? vec3(1.0, 0.45, 0.05) : vec3(0.95, 0.12, 0.03), patches);
		color = mix(color, skin * (0.1 + 0.9 * day_level), 1.0 - smoothstep(-0.02, 0.02, koi(q, city_time * 6.0 + n)));
	}
	color += vec3(1.0, 0.85, 0.6) * smoothstep(1.35, 1.65, shimmer) * (0.1 + 0.12 * lamp_level);
	float away = length(p - vec2(1.3, 6.6)), wave = sin(away * 16.0 - city_time * 5.0) * exp(-away * 1.3);
	color += vec3(0.5, 0.55, 0.5) * max(0.0, wave) * 0.4;
	ALBEDO = color;
	ALPHA = 0.96;
}
