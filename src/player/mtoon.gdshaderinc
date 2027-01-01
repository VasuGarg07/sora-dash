#include "res://src/render/world.gdshaderinc"

uniform vec3 lit_tone = vec3(1.0);
uniform vec3 shade_tone = vec3(1.0);
uniform vec3 glow_tone = vec3(0.0);
uniform float shading_shift = 0.0;
uniform float shading_toony = 0.9;
uniform sampler2D albedo_map : source_color, filter_linear_mipmap_anisotropic, repeat_enable, hint_default_white;
uniform sampler2D normal_map : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D glow_map : source_color, filter_linear_mipmap_anisotropic, repeat_enable, hint_default_black;

varying vec3 lit;
varying vec3 shade;

vec3 bumped(vec3 normal, vec3 vertex, vec2 uv, float side) {
	vec3 right = dFdx(vertex);
	vec3 up = -dFdy(vertex);
	vec2 uv_right = dFdx(uv);
	vec2 uv_up = -dFdy(uv);
	vec3 across_up = cross(up, normal);
	vec3 across_right = cross(normal, right);
	vec3 tangent = across_up * uv_right.x + across_right * uv_up.x;
	vec3 bitangent = across_up * uv_right.y + across_right * uv_up.y;
	float size = max(dot(tangent, tangent), dot(bitangent, bitangent));
	float shrink = size == 0.0 ? 0.0 : side * inversesqrt(size);
	vec2 bump = texture(normal_map, uv).xy * 2.0 - 1.0;
	bump.y = -bump.y;
	return normalize((tangent * bump.x + bitangent * bump.y) * shrink + normal * sqrt(max(0.0, 1.0 - dot(bump, bump))));
}

vec3 toon(vec3 normal, vec3 light, vec3 color) {
	float amount = (dot(normal, light) + shading_shift + 1.0 - shading_toony) / (2.0 - 2.0 * shading_toony);
	return color * mix(shade, lit, clamp(amount, 0.0, 1.0)) / PI;
}
