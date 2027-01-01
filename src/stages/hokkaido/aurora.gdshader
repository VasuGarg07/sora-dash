shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, depth_test_disabled, shadows_disabled, fog_disabled;
#include "res://src/render/world.gdshaderinc"
#include "res://src/stages/hokkaido/noise.gdshaderinc"
#include "res://src/render/sky/veil.gdshaderinc"

const int STEPS = 30;
uniform float power = 0.0;
varying vec3 place;

void vertex() {
	place = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

vec3 curtain(vec3 p, float i) {
	float x = p.x * (0.9 - i * 0.12) + i * 71.0;
	float fold = (noise(vec2(x * 0.012 + city_time * 0.022, i * 9.0 + city_time * 0.015)) - 0.5) * 150.0 + sin(x * 0.03 + city_time * 0.1 + i) * 16.0;
	float across = (p.z + 250.0 + i * 95.0 - fold) / (11.0 + i * 5.0);
	float sheet = exp(-across * across);
	if (sheet < 0.01) return vec3(0.0);
	float up = p.y - 62.0 - i * 34.0 - (noise(vec2(x * 0.02 - city_time * 0.03, i + 3.0)) - 0.5) * 46.0;
	float rays = 0.3 + 0.7 * noise(vec2(x * 0.34 + fold * 0.2, city_time * 0.22 + i)) * (0.5 + 0.9 * noise(vec2(x * 0.07 - city_time * 0.1, i + 4.0)));
	float veil = smoothstep(-4.0, 5.0, up) * exp(-max(up, 0.0) / (30.0 + 26.0 * rays));
	vec3 tone = mix(vec3(0.08, 1.0, 0.5), vec3(0.42, 0.2, 0.95), smoothstep(10.0, 92.0, up));
	return tone * sheet * veil * rays;
}

void fragment() {
	vec3 eye = CAMERA_POSITION_WORLD, way = normalize(place - eye);
	float stride = 330.0 / float(STEPS), jitter = fract(52.9829189 * fract(dot(FRAGCOORD.xy, vec2(0.06711056, 0.00583715))));
	vec3 sum = vec3(0.0);
	for (int i = 0; i < STEPS; i++) {
		float deep = 170.0 + (float(i) + jitter) * stride;
		vec3 p = eye + way * (deep / max(0.2, -way.z));
		float clear = exp(-(deep - 170.0) * 0.0042);
		sum += (curtain(p, 0.0) + curtain(p, 1.0) * 0.85 + curtain(p, 2.0) * 0.7) * clear;
	}
	ALBEDO = sum * stride * 0.052 * power;
	ALPHA = veil(SCREEN_UV, INV_PROJECTION_MATRIX);
}
