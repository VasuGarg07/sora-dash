shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

uniform float level = 1.0;
varying vec3 tone;

void vertex() {
	tone = CUSTOM0.rgb * level;
}

void fragment() {
	ALBEDO = tone;
	FOG = world_fog(VERTEX);
}
