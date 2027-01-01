shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, skip_vertex_transform;
#include "res://src/render/world.gdshaderinc"

uniform float travelled = 0.0;
uniform vec3 color = vec3(1.0);
uniform float strength = 0.0;
varying float shine;

void vertex() {
	vec3 seed = INSTANCE_CUSTOM.xyz;
	float time = mod(city_time, 3600.0);
	float beat = time * 0.55 + seed.x * 9.0, age = fract(beat), jet = floor(seed.z * 8.0);
	vec3 at = vec3(9.0 + fract(jet * 0.37 + floor(beat) * 0.61) * 3.0 + (seed.x - 0.5) - age * 0.9, -0.2 + (2.0 + seed.y * 2.6) * age - 4.2 * age * age, mod(jet * 9.0 + seed.y * 2.4 + travelled, 72.0) - 66.0);
	float size = 0.035 + seed.x * 0.05;
	shine = 1.0 - age;
	VERTEX = (VIEW_MATRIX * vec4(at, 1.0)).xyz + vec3(VERTEX.xy * size * 0.796, 0.0);
}

void fragment() {
	float far = length(UV - 0.5) * 2.0;
	ALBEDO = color * (3.0 - 2.0 * smoothstep(0.0, 0.35, far));
	ALPHA = (1.0 - smoothstep(0.0, 1.0, far)) * shine * strength;
	FOG = vec4(0.0);
}
