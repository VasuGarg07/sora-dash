shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;

vec2 scatter(vec2 p) {
	return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}

float murmur(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(scatter(i).x, scatter(i + vec2(1.0, 0.0)).x, f.x), mix(scatter(i + vec2(0.0, 1.0)).x, scatter(i + 1.0).x, f.x), f.y);
}

float flowing(vec2 p, float time) {
	return murmur(vec2(p.x * 5.0, p.y * 2.2 - time * 2.4)) * 0.6 + murmur(vec2(p.x * 11.0 + 7.0, p.y * 5.5 - time * 3.8)) * 0.4;
}

vec3 pebbles(vec2 p) {
	vec2 cell = floor(p), inside = fract(p), who = vec2(0.0);
	float near = 9.0, next = 9.0;
	for (int x = -1; x <= 1; x++) {
		for (int y = -1; y <= 1; y++) {
			vec2 at = vec2(float(x), float(y)), key = scatter(cell + at);
			float far = length(at + key * 0.8 + 0.1 - inside);
			if (far < near) {
				next = near;
				near = far;
				who = key;
			} else {
				next = min(next, far);
			}
		}
	}
	vec3 stone = mix(vec3(0.05, 0.058, 0.03), vec3(0.17, 0.165, 0.1), who.x * who.x);
	stone = mix(stone, vec3(0.1, 0.13, 0.05), step(0.6, who.y) * 0.7);
	return stone * smoothstep(0.02, 0.24, next - near) * (1.15 - near * 0.6);
}

#define SURFACE \
	vec2 spot = home.xz; \
	float swirl = flowing(spot, city_time); \
	vec2 bent = spot + (swirl - 0.5) * vec2(0.1, 0.16); \
	float shoal = murmur(spot * vec2(1.4, 0.6)); \
	base.rgb = mix(pebbles(bent * 6.5), pebbles(bent * 3.2 + 4.0), 0.35) * mix(vec3(0.6, 0.86, 0.66), vec3(1.2, 1.25, 0.95), shoal) + vec3(0.004, 0.022, 0.015); \
	float lean = flowing(spot + vec2(0.05, 0.0), city_time) - swirl, tilt = flowing(spot + vec2(0.0, 0.08), city_time) - swirl; \
	vec3 up = normalize(vec3(lean * 0.7, 1.0, tilt * 0.7)); \
	vec3 eye = (INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz, mirror = reflect(-eye, up); \
	vec3 high = mix(sky_low, sky_top, 0.72); \
	high = mix(dot(high, vec3(0.25, 0.6, 0.15)) * vec3(0.86, 1.04, 1.02), high, 0.5); \
	vec3 above = mix(hill_tint * vec3(0.09, 0.15, 0.07), high * 0.85, smoothstep(0.16, 0.46, mirror.y)); \
	float graze = 0.34 + 0.42 * pow(1.0 - max(0.0, dot(eye, up)), 2.0); \
	base.rgb *= 1.0 - graze; \
	extra += above * graze; \
	float side = abs(abs(spot.x) - 4.72), bank = side < 0.5 ? smoothstep(0.16, 0.34, side) : 0.0; \
	float froth = smoothstep(0.7, 0.86, murmur(vec2(spot.x * 9.0, spot.y * 4.0 - city_time * 2.6)) * 0.62 + shoal * 0.22 + bank * 0.17); \
	extra += (sky_low * 0.28 + sun_glow * 0.08) * froth * smoothstep(0.35, 0.7, murmur(spot * 16.0 - vec2(0.0, city_time * 3.0))); \
	extra += sun_glow * pow(max(0.0, dot(mirror, sun_way)), 90.0) * 0.8;

#include "res://src/render/lit.gdshaderinc"
