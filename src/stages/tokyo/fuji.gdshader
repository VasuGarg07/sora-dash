shader_type spatial;
render_mode diffuse_lambert, specular_disabled, depth_draw_never, depth_test_disabled, fog_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"
#include "res://src/render/sky/veil.gdshaderinc"

const float TALL = 54.0;
varying vec3 place;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

void vertex() {
	place = VERTEX;
}

void fragment() {
	float high = place.y / TALL;
	float spread = place.x / max(2.0, (1.0 - pow(clamp(high, 0.0, 1.0), 0.465)) * 135.0);
	float streak = noise(vec2(spread * 26.0, high * 2.2)) * 0.6 + noise(vec2(spread * 61.0, high * 5.0)) * 0.4;
	float grain = noise(place.xy * 0.8) * 0.5 + noise(place.xy * 2.3) * 0.5;
	float snow = smoothstep(0.0, 0.07, high - 0.5 - (streak - 0.5) * 0.4);
	vec3 stone = mix(vec3(0.05, 0.07, 0.14), vec3(0.13, 0.13, 0.21), streak) * (0.8 + 0.4 * grain);
	stone = mix(vec3(0.08, 0.12, 0.13), stone, smoothstep(0.06, 0.26, high + (grain - 0.5) * 0.1));
	ALBEDO = mix(stone, vec3(0.9, 0.92, 0.97) * (0.93 + 0.1 * grain), snow);
	ROUGHNESS = 1.0;
	EMISSION = ALBEDO * hemisphere(NORMAL, INV_VIEW_MATRIX) * 1.3;
	ALPHA = veil(SCREEN_UV, INV_PROJECTION_MATRIX);
	float haze = mix(0.66, 0.12, smoothstep(0.02, 0.55, high));
	ALBEDO *= 1.0 - haze;
	EMISSION = EMISSION * (1.0 - haze) + mix(fog_tone, sky_low, 0.65) * 0.8 * haze;
}
