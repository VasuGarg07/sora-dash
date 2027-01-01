#include "res://src/player/mtoon.gdshaderinc"

uniform vec3 outline_tone = vec3(0.0);
uniform float outline_width = 0.0;
uniform float outline_mix = 0.0;
uniform sampler2D outline_map : filter_linear, repeat_enable, hint_default_white;

void vertex() {
	VERTEX += NORMAL * outline_width * textureLod(outline_map, UV, 0.0).g / length(MODEL_MATRIX[1].xyz);
}

void fragment() {
	vec4 paint = texture(albedo_map, UV);
	lit = lit_tone * paint.rgb;
	shade = shade_tone * paint.rgb;
	NORMAL = bumped(-NORMAL, VERTEX, UV, 1.0);
	ALBEDO = outline_tone * outline_mix;
	EMISSION = outline_tone * (1.0 - outline_mix + outline_mix * lit * hemisphere(NORMAL, INV_VIEW_MATRIX));
	FOG = world_fog(VERTEX);
#ifdef CUTOUT
	ALPHA = paint.a;
	ALPHA_SCISSOR_THRESHOLD = 0.01;
	ALPHA_ANTIALIASING_EDGE = 0.5;
#endif
}

void light() {
	DIFFUSE_LIGHT += toon(NORMAL, LIGHT, LIGHT_COLOR);
}
