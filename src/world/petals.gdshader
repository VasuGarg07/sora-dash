shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled;

#include "res://src/render/world.gdshaderinc"

uniform vec3 tone = vec3(1.0);

void fragment() {
	ALBEDO = tone * COLOR.rgb;
	FOG = world_fog(VERTEX);
}
