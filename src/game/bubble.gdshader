shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_back, shadows_disabled, fog_disabled;

uniform vec3 tone = vec3(0.2, 0.77, 1.0);
varying float rim;

void vertex() {
	vec3 view = (MODELVIEW_MATRIX * vec4(VERTEX, 1.0)).xyz;
	rim = 1.0 - abs(dot(normalize(MODELVIEW_NORMAL_MATRIX * NORMAL), normalize(-view)));
}

void fragment() {
	ALBEDO = tone;
	ALPHA = 0.04 + 0.95 * pow(rim, 2.6);
}
