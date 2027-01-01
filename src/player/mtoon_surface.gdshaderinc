#include "res://src/player/mtoon.gdshaderinc"

void fragment() {
	vec4 paint = texture(albedo_map, UV);
	lit = lit_tone * paint.rgb;
	shade = shade_tone * paint.rgb;
	NORMAL = bumped(NORMAL, VERTEX, UV, FRONT_FACING ? 1.0 : -1.0);
	ALBEDO = vec3(1.0);
	EMISSION = lit * hemisphere(NORMAL, INV_VIEW_MATRIX) + glow_tone * texture(glow_map, UV).rgb;
	FOG = world_fog(VERTEX);
#ifdef BLEND
	ALPHA = paint.a;
#endif
#ifdef CUTOUT
	ALPHA = paint.a;
	ALPHA_SCISSOR_THRESHOLD = 0.01;
	ALPHA_ANTIALIASING_EDGE = 0.5;
#endif
}

void light() {
	DIFFUSE_LIGHT += toon(NORMAL, LIGHT, LIGHT_COLOR);
}
