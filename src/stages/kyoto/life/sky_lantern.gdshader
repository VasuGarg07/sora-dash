shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_always, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

varying float up;
varying float shown;

void vertex() {
	float i = float(INSTANCE_ID), lean = sin(city_time * 0.6 + i) * 0.1;
	vec4 spot = INSTANCE_CUSTOM;
	float height = mod(spot.y + city_time * spot.w, 44.0);
	up = VERTEX.y / 1.15 + 0.5;
	shown = smoothstep(0.55, 0.9, lamp_level) * smoothstep(0.0, 3.0, height) * (1.0 - smoothstep(38.0, 44.0, height));
	vec3 p = vec3(VERTEX.x * cos(i) + VERTEX.z * sin(i), VERTEX.y, VERTEX.z * cos(i) - VERTEX.x * sin(i));
	p.yz = vec2(p.y * cos(lean) - p.z * sin(lean), p.y * sin(lean) + p.z * cos(lean));
	VERTEX = p + vec3(spot.x + sin(city_time * 0.2 + i) * 2.0, 8.0 + height, spot.z);
}

void fragment() {
	ALBEDO = mix(vec3(2.0, 1.1, 0.4), vec3(1.0, 0.3, 0.07), up);
	ALPHA = shown;
}
