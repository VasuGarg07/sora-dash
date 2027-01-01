shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

void vertex() {
	float turn = city_time * INSTANCE_CUSTOM.y + INSTANCE_CUSTOM.x, wide = INSTANCE_CUSTOM.z;
	vec3 wing = VERTEX;
	wing.y *= 0.4 + sin(city_time * 7.0 + INSTANCE_CUSTOM.x) * (sin(turn * 2.0) > -0.2 ? 1.5 : 0.2);
	float c = cos(0.35), s = sin(0.35);
	wing.xy = vec2(c * wing.x - s * wing.y, s * wing.x + c * wing.y);
	float yaw = PI - turn;
	wing.xz = vec2(cos(yaw) * wing.x + sin(yaw) * wing.z, cos(yaw) * wing.z - sin(yaw) * wing.x);
	VERTEX = wing + vec3(cos(turn) * wide, sin(turn * 1.7) * 0.8, sin(turn) * wide);
}

void fragment() {
	ALBEDO = vec3(0.905, 0.922, 0.956) * day_level;
	FOG = world_fog(VERTEX);
}
