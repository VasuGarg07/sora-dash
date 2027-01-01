shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, depth_draw_never, depth_test_disabled, fog_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"
#include "res://src/render/sky/veil.gdshaderinc"

varying vec3 place;

void vertex() {
	place = VERTEX;
}

void fragment() {
	float windows = COLOR.a * step(0.25, fract(place.y * 0.9)) * step(0.18, fract((place.x + place.z) * 1.3));
	vec3 tone = mix(COLOR.rgb, vec3(0.1, 0.13, 0.18), windows);
	float haze = mix(0.3, 0.1, smoothstep(0.0, 40.0, place.y));
	vec3 air = mix(fog_tone, sky_low, 0.65) * 0.8;
	float lit = smoothstep(0.3, 0.9, lamp_level);
	ALBEDO = tone * (1.0 - haze);
	ROUGHNESS = 0.5;
	EMISSION = tone * hemisphere(NORMAL, INV_VIEW_MATRIX) * 1.2 * (1.0 - haze) + air * haze;
	EMISSION += COLOR.rgb * vec3(1.0, 0.62, 0.34) * lit * 0.7;
	EMISSION += vec3(1.0, 0.78, 0.45) * windows * (0.15 + 1.1 * lit);
	ALPHA = veil(SCREEN_UV, INV_PROJECTION_MATRIX);
}
