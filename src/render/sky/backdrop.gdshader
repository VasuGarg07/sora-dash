shader_type spatial;
render_mode unshaded, depth_draw_never, depth_test_disabled, shadows_disabled, fog_disabled, blend_mix;
#include "res://src/render/sky/veil.gdshaderinc"

uniform vec3 top;
uniform vec3 mid;
uniform vec3 low;
uniform vec3 horizon;
uniform vec3 sun;
uniform float stars;
uniform float across;
uniform float sun_height;
uniform float moon_height;
varying vec2 at;

void vertex() {
	at = vec2(VERTEX.x, VERTEX.y + 105.0);
}

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void fragment() {
	float h = at.y - 4.6;
	vec3 color = mix(horizon, low, smoothstep(0.0, 20.0, h));
	color = mix(color, mid, smoothstep(14.0, 52.0, h));
	color = mix(color, top, smoothstep(44.0, 118.0, h));
	vec2 cell = floor(at / 1.9), inside = fract(at / 1.9) - 0.5;
	float twinkle = hash(cell);
	vec2 nudge = vec2(hash(cell + 3.0), hash(cell + 7.0)) - 0.5;
	color += vec3(0.9, 0.92, 1.0) * stars * step(0.93, twinkle) * (1.0 - smoothstep(0.0, 0.075, length(inside - nudge * 0.7))) * smoothstep(20.0, 60.0, h);
	float away = length(at - vec2(across, sun_height));
	color += sun * (exp(-away * 0.075) * 0.42 + exp(-away * 0.022) * 0.14) * smoothstep(-30.0, 10.0, sun_height);
	color = mix(color, vec3(1.0, 0.97, 0.86), 1.0 - smoothstep(8.4, 9.0, away));
	float moon = length(at - vec2(across, moon_height));
	color += vec3(0.5, 0.52, 0.8) * exp(-moon * 0.09) * 0.32 * smoothstep(-20.0, 20.0, moon_height);
	float craters = 0.86 + 0.14 * smoothstep(0.35, 0.65, hash(floor(at * 0.9)) * 0.3 + 0.5 * sin(at.x * 0.9) * sin(at.y * 1.1) + 0.45);
	ALBEDO = mix(color, vec3(0.86, 0.87, 0.98) * craters, 1.0 - smoothstep(6.7, 7.2, moon));
	ALPHA = veil(SCREEN_UV, INV_PROJECTION_MATRIX);
}
