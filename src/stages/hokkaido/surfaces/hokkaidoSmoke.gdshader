shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, skip_vertex_transform;
#include "res://src/render/world.gdshaderinc"
#include "res://src/stages/hokkaido/noise.gdshaderinc"

varying float age;
varying float start;

void vertex() {
	float size = CUSTOM0.g;
	start = CUSTOM0.r;
	age = fract(city_time * 0.11 + start);
	vec3 at = VERTEX + vec3(age * age * 2.6 + sin(city_time * 0.7 + age * 5.0) * 0.25 * age, age * 4.6, age * 0.6) * size;
	VERTEX = (MODELVIEW_MATRIX * vec4(at, 1.0)).xyz;
	VERTEX.xy += (UV - 0.5) * (0.7 + age * 2.8) * size;
}

void fragment() {
	vec2 p = UV * 3.0 + start * 40.0 - vec2(0.0, city_time * 0.25);
	float puff = noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15;
	float body = 1.0 - smoothstep(0.1, 0.5, length(UV - 0.5) + (puff - 0.5) * 0.35);
	ALBEDO = smoke_tint * (0.72 + 0.5 * (UV.y * 0.6 + puff * 0.4));
	ALPHA = body * smoothstep(0.0, 0.08, age) * pow(1.0 - age, 1.4) * 0.62;
	FOG = vec4(0.0);
}
