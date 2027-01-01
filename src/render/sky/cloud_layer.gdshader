shader_type spatial;
render_mode unshaded, depth_draw_never, depth_test_disabled, shadows_disabled, fog_disabled, blend_premul_alpha;
#include "res://src/render/sky/veil.gdshaderinc"

uniform sampler2D clouds : repeat_enable, filter_linear;
uniform vec3 lit;
uniform vec3 shade;
uniform vec3 rim;
uniform float drift;
uniform float share = 1.0;
varying vec2 at;

void vertex() {
	at = vec2(VERTEX.x, VERTEX.y + 105.0);
}

void fragment() {
	vec2 uv = vec2(at.x / 560.0 + 0.5 + drift, (at.y + 25.0) / 140.0);
	vec4 cloud = texture(clouds, vec2(uv.x, 1.0 - uv.y)) * (1.0 - step(0.99, uv.y)) * step(0.002, uv.y) * share * veil(SCREEN_UV, INV_PROJECTION_MATRIX);
	ALBEDO = lit * cloud.r + shade * cloud.g + rim * cloud.b;
	ALPHA = cloud.a;
}
