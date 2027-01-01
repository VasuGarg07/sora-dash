shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled, skip_vertex_transform;
#include "res://src/render/world.gdshaderinc"

const float REACH = 56.0;

uniform float travelled = 0.0;
uniform float strength = 0.0;

varying float shine;

void vertex() {
	vec3 spot = INSTANCE_CUSTOM.xyz;
	float own = spot.x * 7.0 + spot.y * 13.0;
	vec3 at = spot + vec3(sin(city_time * 0.7 + own), sin(city_time * 1.1 + own * 2.0) * 0.5, cos(city_time * 0.6 + own)) * 0.6;
	at.z = mod(spot.z + travelled, REACH) - REACH + 4.0;
	shine = (0.25 + 0.75 * pow(0.5 + 0.5 * sin(city_time * 1.8 + own * 3.0), 2.0)) * strength;
	vec3 view = (VIEW_MATRIX * vec4(at, 1.0)).xyz;
	float far = max(1.0, -view.z);
	view.xy += VERTEX.xy * min(26.0, 150.0 / far) * far / (450.0 * PROJECTION_MATRIX[1][1]);
	VERTEX = view;
}

void fragment() {
	float away = length(UV - 0.5) * 2.0;
	float light = exp(-away * away * 9.0) * 0.6 + (1.0 - smoothstep(0.1, 0.24, away)) * 1.6;
	ALBEDO = vec3(1.0, 0.86, 0.3) * light * shine * (1.0 - smoothstep(0.7, 1.0, away));
}
