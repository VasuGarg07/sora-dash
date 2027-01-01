shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define HAS_MAP
#define HAS_BUMP
#include "res://src/stages/hokkaido/lamp.gdshaderinc"
#include "res://src/stages/hokkaido/glint.gdshaderinc"
#define HELPERS varying float glint;
#define SURFACE extra += base.rgb * lamp_warmth(home, NORMAL, VIEW_MATRIX, lamp_level); glint = 1.0 + snow_glint(home, length(VERTEX), city_time);
#include "res://src/render/lit.gdshaderinc"

void light() {
	float facing = max(dot(NORMAL, LIGHT), 0.0);
	vec3 power = facing * ATTENUATION * LIGHT_COLOR / PI;
	vec3 middle = normalize(LIGHT + VIEW);
	float a2 = pow(ROUGHNESS, 4.0), high = max(dot(NORMAL, middle), 0.0), seen = max(dot(NORMAL, VIEW), 0.0001);
	float spread = a2 / pow(high * high * (a2 - 1.0) + 1.0, 2.0);
	float hide = 0.5 / max(mix(2.0 * facing * seen, facing + seen, ROUGHNESS * ROUGHNESS), 0.0001);
	float fresnel = mix(0.04, 1.0, pow(1.0 - max(dot(LIGHT, middle), 0.0), 5.0));
	DIFFUSE_LIGHT += power * glint;
	SPECULAR_LIGHT += power * spread * hide * fresnel * SPECULAR_AMOUNT;
}
