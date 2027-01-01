shader_type spatial;
render_mode unshaded;
#include "res://src/render/world.gdshaderinc"

varying vec3 tone;

void vertex() {
	tone = CUSTOM0.rgb;
}

void fragment() {
	ALBEDO = tone;
	FOG = world_fog(VERTEX);
}
