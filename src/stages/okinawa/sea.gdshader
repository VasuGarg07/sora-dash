shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_always, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

const float LEVEL = -0.32;
const vec4 WAVES[9] = {
	vec4(-0.078961, -0.024426, 0.041766, 0.082653),
	vec4(-0.102738, -0.060090, 0.099913, 0.119020),
	vec4(-0.127350, -0.114701, 0.136978, 0.171389),
	vec4(-0.155461, -0.191683, 0.080929, 0.246801),
	vec4(-0.197799, -0.295262, 0.062863, 0.355393),
	vec4(-0.277934, -0.429717, 0.046138, 0.511766),
	vec4(-0.437023, -0.593376, 0.032906, 0.736943),
	vec4(-0.735408, -0.765059, 0.023147, 1.061198),
	vec4(-1.244936, -0.886172, 0.016175, 1.528125)
};
const float PACE[9] = { 0.900000, 1.080000, 1.296000, 1.555200, 1.866240, 2.239488, 2.687386, 3.224863, 3.869835 };

uniform float travelled = 0.0;
uniform float daylight = 1.0;
uniform vec3 sky_high = vec3(0.5);
uniform vec3 sky_near = vec3(0.5);
uniform vec3 glow = vec3(1.0);
uniform vec3 glitter_way = vec3(0.0, 0.3, -0.95);

varying vec3 at;
varying vec2 ground;

void swell(vec2 p, float calm, out vec3 offset, out vec3 normal, out float crest) {
	offset = vec3(0.0);
	vec2 slope = vec2(0.0);
	crest = 0.0;
	for (int i = 0; i < 9; i++) {
		vec4 s = WAVES[i];
		float phase = dot(s.xy, p) - PACE[i] * city_time + float(i) * 2.4, a = s.z * calm, c = cos(phase), n = sin(phase);
		offset += vec3(-s.x / s.w * a * n * 0.85, a * c, -s.y / s.w * a * n * 0.85);
		slope -= s.xy * a * n;
		crest += s.w * a * c;
	}
	normal = normalize(vec3(-slope.x, 1.0, -slope.y));
}

void vertex() {
	float across = UV.x, along = 1.0 - UV.y;
	vec3 spot = vec3(7.2 + 185.0 * across * across, LEVEL, 16.0 - 216.0 * pow(along, 1.6));
	ground = vec2(spot.x, spot.z - travelled);
	vec3 offset, normal;
	float crest;
	swell(ground, smoothstep(9.0, 26.0, spot.x), offset, normal, crest);
	VERTEX = spot + offset;
	at = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

float layers(vec2 p) {
	return noise(p) * 0.55 + noise(p * 2.3 + 7.0) * 0.29 + noise(p * 5.1 + 3.0) * 0.16;
}

float ripples(vec2 p) {
	float t = city_time;
	return noise(p * 1.4 + vec2(t * 0.7, t * 0.4)) * 0.5 + noise(p * 3.1 - vec2(t * 0.9, t * 0.6)) * 0.3 + noise(p * 6.7 + vec2(t * 1.3, -t)) * 0.2;
}

float caustic(vec2 p) {
	p = mod(p, 6.2832) - 250.0;
	vec2 i = p;
	float c = 1.0;
	for (int n = 0; n < 3; n++) {
		float t = city_time * 0.7 * (1.0 - 3.5 / float(n + 3));
		i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
		c += 1.0 / length(vec2(p.x / (sin(i.x + t) / 0.005), p.y / (cos(i.y + t) / 0.005)));
	}
	return pow(abs(1.17 - pow(c / 3.0, 1.4)), 8.0);
}

float fall(float low, float high, float x) {
	return 1.0 - smoothstep(low, high, x);
}

void fragment() {
	float time = city_time;
	vec3 offset, normal;
	float crest, away = length(CAMERA_POSITION_WORLD - at);
	swell(ground, smoothstep(9.0, 26.0, ground.x), offset, normal, crest);
	float h = ripples(ground), fine = exp(-away * 0.02) + 0.15;
	vec2 slant = vec2(h - ripples(ground + vec2(0.12, 0.0)), h - ripples(ground + vec2(0.0, 0.12)));
	normal = normalize(normal + vec3(slant.x, 0.0, slant.y) * 2.4 * fine);

	float edge = 8.3 + sin(time * 0.8 + noise(vec2(ground.y * 0.1, 3.0)) * 6.0) * 0.55 + (noise(vec2(ground.y * 0.6, time * 0.2)) - 0.5) * 0.9;
	float shore = ground.x - edge;
	float blur = length(fwidth(ground));
	float clear = fall(0.08, 0.6, blur), crisp = fall(0.15, 0.8, blur);
	vec2 bed = ground + slant * mix(1.0, 5.0, clear);
	float deep = bed.x - 8.0 + (layers(bed * 0.09) - 0.5) * 16.0;
	vec3 water = mix(vec3(0.2, 0.76, 0.58), vec3(0.0, 0.52, 0.52), smoothstep(0.0, 6.0, deep));
	water = mix(water, vec3(0.0, 0.24, 0.6), smoothstep(7.0, 30.0, deep));
	water = mix(water, vec3(0.0, 0.08, 0.36), smoothstep(26.0, 70.0, deep));

	if (shore < 46.0) {
		float shape = layers(bed * vec2(0.24, 0.17) + 20.0), detail = mix(0.5, layers(bed * 1.6), crisp);
		float reef = smoothstep(0.47, 0.54, shape + (detail - 0.5) * 0.16) * smoothstep(2.5, 6.0, shore) * fall(22.0, 46.0, shore);
		vec3 coral = mix(vec3(0.0, 0.16, 0.2), vec3(0.16, 0.3, 0.16), smoothstep(0.35, 0.65, detail));
		coral = mix(coral, vec3(0.72, 0.2, 0.3), smoothstep(0.62, 0.72, noise(bed * 1.1 + 40.0)) * 0.7 * crisp);
		coral = mix(coral, vec3(0.8, 0.5, 0.14), smoothstep(0.7, 0.78, noise(bed * 1.4 + 90.0)) * 0.7 * crisp);
		water = mix(water, coral, reef * 0.82);
	}
	if (shore < 17.0 && away < 55.0)
		water += vec3(0.25, 0.8, 0.6) * min(caustic(bed * 1.5), 1.0) * fall(1.0, 17.0, shore) * fall(14.0, 55.0, away) * 0.42;
	water += vec3(0.0, 0.2, 0.16) * max(0.0, at.y - LEVEL) * 1.6;
	water *= daylight * mix(vec3(1.0), glow, 0.22);

	vec3 eye = normalize(CAMERA_POSITION_WORLD - at), mirror = reflect(-eye, normal);
	float graze = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(eye, normal)), 5.0);
	vec3 color = mix(water, mix(sky_near, sky_high, clamp(mirror.y * 1.7, 0.0, 1.0)), min(0.34, graze * 0.6));
	float to_sun = max(0.0, dot(mirror, glitter_way)), spark = step(0.72, noise(ground * 5.0 + time * 1.4));
	color += glow * (pow(to_sun, 26.0) * 0.12 + pow(to_sun, 80.0) * (0.3 + spark * 5.0)) * (1.0 - rain_level) * (1.0 - night_level * 0.7);

	float lace = noise(ground * 2.4 + time * 0.25) * 0.55 + noise(ground * 6.8 - time * 0.3) * 0.45;
	float roll = sin(shore * 0.95 + time * 0.85 + noise(vec2(ground.y * 0.13, time * 0.07)) * 5.0);
	float breaker = smoothstep(0.62, 0.98, roll) * smoothstep(0.4, 2.0, shore) * fall(5.0, 12.0, shore) * smoothstep(0.32, 0.55, noise(vec2(ground.y * 0.16, floor(time * 0.13)) + 8.0));
	float wash = fall(0.0, 1.3, abs(shore - 0.35));
	float foam = max((wash + breaker) * smoothstep(0.28, 0.6, lace), smoothstep(0.25, 0.55, crest) * smoothstep(0.5, 0.74, lace));
	foam = clamp(foam, 0.0, 0.95);
	color = mix(color, mix(vec3(1.0), glow, 0.4) * mix(0.25, 1.1, daylight), foam);
	color += vec3(0.0, 0.75, 1.3) * foam * night_level * fall(6.0, 30.0, shore);

	color = mix(color, fog_tone, smoothstep(70.0, 215.0, away) * 0.8);
	ALBEDO = color * 0.72;
	ALPHA = smoothstep(0.0, 0.35, shore) * mix(0.75, 1.0, smoothstep(0.0, 3.0, shore));
	FOG = vec4(0.0);
}
