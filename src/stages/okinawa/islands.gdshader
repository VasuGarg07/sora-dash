shader_type spatial;
render_mode depth_draw_always, diffuse_lambert, specular_schlick_ggx;
#include "res://src/render/world.gdshaderinc"

uniform sampler2D rock_map : source_color, repeat_enable, filter_linear_mipmap_anisotropic;
uniform sampler2D rock_normal : repeat_enable, filter_linear_mipmap_anisotropic;

varying vec3 place;
varying vec3 facing;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

float leaves(vec3 at) {
	vec2 flat_side = at.xz * 1.9, tall_side = vec2(at.x + at.z * 0.6, at.y * 1.4) * 2.1;
	return noise(flat_side + tall_side.yx * 0.5) * 0.55 + noise(tall_side * 2.3 + flat_side) * 0.45;
}

void vertex() {
	place = VERTEX;
	facing = NORMAL;
}

void fragment() {
	float woods = COLOR.r, dome = COLOR.g, kind = COLOR.b, high = COLOR.a;
	float fade = 1.0 - smoothstep(0.25, 0.9, length(fwidth(place.xz)));
	float leaf = mix(0.5, leaves(place), fade);
	vec3 tree = mix(vec3(0.035, 0.115, 0.03), vec3(0.15, 0.29, 0.055), clamp(kind * 0.75 + leaf * 0.35, 0.0, 1.0));
	tree = mix(tree, vec3(0.27, 0.29, 0.08), step(0.86, kind) * 0.5) * (0.35 + 0.65 * dome) * (0.6 + 0.8 * leaf);
	vec2 wall = vec2(place.x + place.z, place.y) * 0.16;
	vec3 rock = texture(rock_map, wall).rgb * vec3(0.95, 0.86, 0.72);
	vec3 sand = vec3(0.74, 0.62, 0.43) * (0.85 + 0.25 * noise(place.xz * 0.9));
	float steep = 1.0 - smoothstep(0.62, 0.86, facing.y);
	vec3 shore = mix(sand, rock, steep);
	ALBEDO = mix(shore, tree, woods);
	vec3 bend = vec3(noise(place.xz * 3.1) - 0.5, 0.0, noise(place.zx * 3.1 + 9.0) - 0.5) * 0.9 * fade * woods;
	vec3 chips = (texture(rock_normal, wall).xyz * 2.0 - 1.0) * steep * (1.0 - woods) * 0.7;
	NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(bend + vec3(chips.x, chips.y, 0.0), 0.0)).xyz);
	ROUGHNESS = mix(0.9, 0.72, woods);
	SPECULAR = mix(0.5, 0.25, woods);
	BACKLIGHT = vec3(0.3, 0.42, 0.08) * woods * (0.35 + 0.65 * dome);
	AO = mix(1.0, 0.35 + 0.65 * dome, woods) * mix(1.0, 0.75 + 0.25 * smoothstep(0.0, 0.1, high), woods);
	EMISSION = ALBEDO * hemisphere(NORMAL, INV_VIEW_MATRIX) * AO;
	ALPHA = 1.0;
	float feet = (1.0 - smoothstep(0.0, 14.0, place.y)) * (0.35 + 0.35 * noise(vec2(place.x * 0.05 + city_time * 0.03, place.y * 0.16)));
	FOG = vec4(mix(fog_tone, sky_low, 0.4), clamp(world_fog(VERTEX).a * 0.28 + feet, 0.0, 0.85));
}
