shader_type spatial;
render_mode unshaded;
#include "res://src/render/world.gdshaderinc"

varying vec3 tone;

void vertex() {
	vec3 cell = floor(VERTEX * vec3(2.0, 3.0, 2.0));
	tone = CUSTOM0.rgb * (0.8 + 0.4 * sin(city_time * 3.0 + cell.x * 2.4 + cell.z * 1.7 + cell.y));
}

void fragment() {
	ALBEDO = tone;
	FOG = world_fog(VERTEX);
}
