shader_type spatial;
render_mode shadows_disabled;

#include "res://src/render/world.gdshaderinc"

uniform vec3 tone = vec3(0.01033, 0.01096, 0.01938);

void fragment() {
	ALBEDO = tone;
	ROUGHNESS = 0.95;
	EMISSION = tone * hemisphere(NORMAL, INV_VIEW_MATRIX);
	FOG = world_fog(VERTEX);
}
