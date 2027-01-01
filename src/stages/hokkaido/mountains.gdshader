shader_type spatial;
render_mode depth_draw_always, diffuse_lambert, specular_schlick_ggx;
#include "res://src/render/world.gdshaderinc"
#include "res://src/stages/hokkaido/noise.gdshaderinc"

uniform sampler2D rock_map : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
varying vec3 place;
varying vec3 facing;

void vertex() {
	place = VERTEX;
	facing = NORMAL;
}

void fragment() {
	float grain = noise(place.xy * 0.55 + place.z * 0.4) * 0.6 + noise(place.xy * 1.7 - place.z) * 0.4;
	float settle = facing.y + (grain - 0.5) * 0.34 + smoothstep(18.0, 46.0, place.y) * 0.13;
	float bare = 1.0 - smoothstep(0.64, 0.72, settle);
	vec3 rock = texture(rock_map, vec2(place.x + place.z, place.y) * 0.07).rgb * vec3(0.3, 0.33, 0.42) * (0.55 + 0.9 * noise(vec2(place.x * 0.9 + place.z, place.y * 0.35)));
	vec3 snow = vec3(0.78, 0.84, 0.95) * (0.9 + 0.16 * grain);
	float trees = (1.0 - smoothstep(7.0, 21.0, place.y + (grain - 0.5) * 9.0)) * smoothstep(0.38, 0.6, noise(vec2(place.x * 1.5, place.y * 0.75 + place.z * 0.6)) * 0.7 + grain * 0.3);
	ALBEDO = mix(mix(snow, rock, bare * 0.94), vec3(0.07, 0.13, 0.15), trees * 0.75);
	ROUGHNESS = 0.85;
	EMISSION = ALBEDO * hemisphere(NORMAL, INV_VIEW_MATRIX) * 1.25;
	ALPHA = 1.0;
	float feet = (1.0 - smoothstep(0.0, 20.0, place.y)) * (0.35 + 0.35 * noise(vec2(place.x * 0.05 + city_time * 0.03, place.y * 0.16)));
	FOG = vec4(mix(fog_tone, sky_low, 0.4), clamp(world_fog(VERTEX).a * 0.28 + feet, 0.0, 0.85));
}
