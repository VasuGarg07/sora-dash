float dots(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float ripple(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(dots(i), dots(i + vec2(1.0, 0.0)), f.x), mix(dots(i + vec2(0.0, 1.0)), dots(i + 1.0), f.x), f.y);
}

#define SURFACE \
	vec2 p = vec2(home.x * 2.2, home.z * 2.2 / STRETCH - city_time * FLOW) + city_time * 0.12; \
	float h = ripple(p); \
	vec3 up = normalize(vec3(h - ripple(p + vec2(0.2, 0.0)), FLATNESS, h - ripple(p + vec2(0.0, 0.2)))); \
	vec3 eye = (INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz; \
	vec3 mirror = reflect(-eye, up); \
	float graze = GRAZE + 0.4 * pow(1.0 - max(0.0, dot(eye, up)), 2.0); \
	vec3 sky = mix(sky_low, sky_top, clamp(mirror.y * 2.3, 0.0, 1.0)); \
	vec2 puffs = mirror.xz / max(0.12, mirror.y) * 1.3; \
	sky = mix(sky, cloud_lit, 0.65 * smoothstep(0.5, 0.75, ripple(puffs) * 0.65 + ripple(puffs * 2.7) * 0.35)); \
	float ridge = 0.09 + 0.2 * smoothstep(0.1, 0.8, abs(mirror.x)) + (ripple(mirror.xz * 11.0) - 0.5) * 0.1; \
	sky = mix(hill_tint * vec3(0.07, 0.16, 0.09), sky, smoothstep(ridge - 0.02, ridge + 0.03, mirror.y)); \
	float glint = max(0.0, dot(mirror, sun_way)); \
	base.rgb *= 0.5 * (1.0 - graze); \
	rough = 1.0; \
	extra += sky * 0.74 * graze + sun_glow * (pow(glint, 260.0) * 4.0 + pow(glint, 40.0) * 0.2); \
	extra += (sky_low * 0.7 + 0.1) * FOAM * smoothstep(0.66, 0.78, ripple(p * vec2(1.7, 1.0) + 9.0));

#include "res://src/render/lit.gdshaderinc"
