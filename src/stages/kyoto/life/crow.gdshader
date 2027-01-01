shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

void vertex() {
	float i = float(INSTANCE_ID), t = city_time + i * 3.7;
	float across = mod(city_time * 0.03 + 0.6 + mod(i, 3.0) * 0.02, 1.7);
	float turn = -PI / 2.0 - 0.2;
	vec3 p = VERTEX * 1.5 * vec3(1.0, 0.3 + sin(t * 7.0) * 1.8, 1.0);
	p.xz = vec2(p.x * cos(turn) + p.z * sin(turn), p.z * cos(turn) - p.x * sin(turn));
	VERTEX = p + vec3(-70.0 + across * 88.0 - i * 2.1, 13.0 + sin(t * 0.7) * 1.2 + mod(i, 4.0), -46.0 - mod(i, 5.0) * 4.0);
}

void fragment() {
	ALBEDO = vec3(0.00857, 0.00651, 0.01033);
	FOG = world_fog(VERTEX);
}
