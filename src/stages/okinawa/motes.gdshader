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
	float side = seed.x < 0.5 ? -1.0 : 1.0;
	vec3 at = vec3(side * (3.6 + seed.y * 6.5) + sin(time * 0.6 + seed.z * 40.0) * 0.8, 0.5 + fract(seed.x * 7.0) * 3.6 + sin(time * 0.9 + seed.y * 30.0) * 0.4, mod(seed.z * 60.0 + travelled + cos(time * 0.5 + seed.x * 50.0) * 0.8, 60.0) - 55.0);
	float size = 0.045 + seed.y * 0.05;
	shine = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(time * (1.2 + seed.y * 2.0) + seed.x * 60.0), 2.0);
	VERTEX = (VIEW_MATRIX * vec4(at, 1.0)).xyz + vec3(VERTEX.xy * size * 0.796, 0.0);
}

void fragment() {
	float far = length(UV - 0.5) * 2.0;
	ALBEDO = color * (3.0 - 2.0 * smoothstep(0.0, 0.35, far));
	ALPHA = (1.0 - smoothstep(0.0, 1.0, far)) * shine * strength;
	FOG = vec4(0.0);
}
