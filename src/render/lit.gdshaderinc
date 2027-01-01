#include "res://src/render/world.gdshaderinc"

#ifndef WRAP
#define WRAP repeat_enable
#endif

uniform vec3 tint = vec3(1.0);
uniform float roughness : hint_range(0.0, 1.0) = 1.0;
uniform float metalness : hint_range(0.0, 1.0) = 0.0;
uniform vec3 emissive = vec3(0.0);

#ifdef HAS_MAP
uniform sampler2D map : source_color, WRAP, filter_linear_mipmap_anisotropic;
#endif
#ifdef HAS_ARM
uniform sampler2D normal_map : WRAP, filter_linear_mipmap_anisotropic;
uniform sampler2D arm_map : WRAP, filter_linear_mipmap_anisotropic;
uniform float normal_scale = 1.0;
#endif
#ifdef HAS_BUMP
uniform sampler2D bump_map : WRAP, filter_linear_mipmap_anisotropic;
uniform float bump_scale = 1.0;
#endif
#ifdef HAS_EMISSIVE
uniform sampler2D emissive_map : source_color, WRAP, filter_linear_mipmap_anisotropic;
uniform float room_share = 0.0;
#endif
#ifdef CUTOUT
uniform float alpha_test = 0.45;
#endif
#ifdef SEE_THROUGH
uniform float opacity = 1.0;
#endif

varying vec3 tone;
varying vec3 home;

vec2 flip(vec2 uv) {
	return vec2(uv.x, 1.0 - uv.y);
}

vec3 mapped_normal(vec3 place, vec3 normal, vec2 uv, vec3 detail) {
	vec3 across = dFdx(place), down = dFdy(place);
	vec2 s = dFdx(uv), t = dFdy(uv);
	float turn = sign(dot(cross(across, down), normal));
	vec3 a = cross(down, normal) * turn, b = cross(normal, across) * turn;
	vec3 tangent = a * s.x + b * t.x, other = a * s.y + b * t.y;
	float size = max(dot(tangent, tangent), dot(other, other));
	float scale = size == 0.0 ? 0.0 : inversesqrt(size);
	return normalize(tangent * scale * detail.x + other * scale * detail.y + normal * detail.z);
}

vec3 bumped_normal(vec3 place, vec3 normal, vec2 rise) {
	vec3 across = normalize(dFdx(place)), down = normalize(dFdy(place));
	vec3 a = cross(down, normal), b = cross(normal, across);
	float det = dot(across, a);
	return normalize(abs(det) * normal - sign(det) * (rise.x * a + rise.y * b));
}

vec3 bounce(float ao, vec3 albedo) {
	vec3 a = 2.0404 * albedo - 0.3324, b = -4.7951 * albedo + 0.6417, c = 2.7552 * albedo + 0.6903;
	return max(vec3(ao), ((ao * a + b) * ao + c) * ao);
}

#ifdef AGED
float patch_hash(vec2 p) {
	return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
}

float patches(vec2 p, float cells) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float low = mod(i.y, cells), high = mod(i.y + 1.0, cells);
	return mix(mix(patch_hash(vec2(i.x, low)), patch_hash(vec2(i.x + 1.0, low)), f.x), mix(patch_hash(vec2(i.x, high)), patch_hash(vec2(i.x + 1.0, high)), f.x), f.y);
}

float aging(vec3 at) {
	float broad = patches(vec2(at.x * 0.25 + at.y * 0.31, at.z * 0.25), 6.0);
	float middle = patches(vec2(at.x * 0.75 - at.y * 0.9 + 7.0, at.z * 0.75), 18.0);
	float fine = patches(vec2(at.x * 2.5 + at.y * 2.1, at.z * 2.5), 60.0);
	return broad * 0.5 + middle * 0.32 + fine * 0.18 - 0.5;
}
#endif

#ifdef LEAF
vec3 leaf_sheen(vec3 normal, vec3 view, mat4 to_world) {
	float away = 1.0 + min(dot(normal, view), 0.0);
	vec3 way = (to_world * vec4(normalize(mix(reflect(-view, normal), normal, 0.52)), 0.0)).xyz;
	vec3 sky = vec3(0.688, 0.741, 0.863) + 0.75 * (vec3(0.468, 0.392, 0.361) * way.x + vec3(0.646, 0.799, 1.072) * way.y + vec3(0.374, 0.327, 0.307) * way.z);
	return max(sky, vec3(0.0)) * 0.08 * (1.0 - away * away) * sky_level;
}
#endif

#ifdef HELPERS
HELPERS
#endif

void vertex() {
	tone = CUSTOM0.rgb;
	home = VERTEX;
#ifdef MOTION
	MOTION
#endif
}

void fragment() {
	vec2 uv = flip(UV);
	vec4 base = vec4(tint * tone, 1.0);
#ifdef HAS_MAP
	base *= texture(map, uv);
#endif
#ifdef LEAF
	if (!FRONT_FACING) NORMAL = -NORMAL;
#endif
	float rough = roughness, metal = metalness;
	vec3 shade = vec3(1.0);
#ifdef HAS_ARM
	vec3 arm = texture(arm_map, uv).rgb;
	rough *= arm.g;
	metal *= arm.b;
	vec3 detail = texture(normal_map, uv).xyz * 2.0 - 1.0;
	detail.xy *= normal_scale;
	NORMAL = mapped_normal(VERTEX, NORMAL, UV, detail);
	shade = bounce(arm.r, base.rgb * (1.0 - metal));
#endif
#ifdef HAS_BUMP
	vec2 du = dFdx(uv), dv = dFdy(uv);
	float here = texture(bump_map, uv).r;
	NORMAL = bumped_normal(VERTEX, NORMAL, bump_scale * vec2(texture(bump_map, uv + du).r - here, texture(bump_map, uv + dv).r - here));
#endif
#ifdef AGED
	float age = aging(home);
	base.rgb *= 1.0 + age * vec3(0.5, 0.52, 0.58);
	rough = clamp(rough * (1.0 - age * 0.35), 0.0, 1.0);
#endif
	vec3 extra = emissive;
#ifdef HAS_EMISSIVE
	extra *= texture(emissive_map, uv).rgb * mix(1.0, room_level, room_share);
#endif
#ifdef LEAF
	extra += leaf_sheen(NORMAL, VIEW, INV_VIEW_MATRIX);
#endif
#ifdef SURFACE
	SURFACE
#endif
	ALBEDO = base.rgb;
	ROUGHNESS = max(rough, 0.0525);
	METALLIC = metal;
	SPECULAR = 0.5;
	AO = shade.g;
#ifdef VARNISH
	CLEARCOAT = 1.0;
	CLEARCOAT_ROUGHNESS = 0.05;
#endif
#ifdef CUTOUT
	float feather = IN_SHADOW_PASS ? 0.0 : min(0.5 * fwidth(base.a), alpha_test - 0.004);
	ALPHA = base.a;
	ALPHA_SCISSOR_THRESHOLD = alpha_test - feather;
	ALPHA_ANTIALIASING_EDGE = feather;
#endif
#ifdef SEE_THROUGH
	ALPHA = base.a * opacity;
#endif
	EMISSION = extra + base.rgb * (1.0 - metal) * shade * hemisphere(NORMAL, INV_VIEW_MATRIX);
	FOG = world_fog(VERTEX);
}
