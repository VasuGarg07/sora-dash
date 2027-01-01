#include "res://src/render/world.gdshaderinc"

uniform sampler2D map : source_color, repeat_disable, filter_linear_mipmap;

varying vec3 tone;

void vertex() {
	tone = CUSTOM0.rgb * (LEVEL);
#ifdef DRIFT
	VERTEX += DRIFT;
#endif
}

void fragment() {
	vec4 light = texture(map, vec2(UV.x, 1.0 - UV.y));
	ALBEDO = light.rgb * tone;
	ALPHA = light.a;
	FOG = vec4(0.0);
}
