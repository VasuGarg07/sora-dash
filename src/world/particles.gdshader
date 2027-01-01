shader_type spatial;
render_mode unshaded, blend_premul_alpha, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled, skip_vertex_transform;

varying vec4 look;
varying float glow;
varying vec2 at;

void vertex() {
	look = COLOR;
	glow = INSTANCE_CUSTOM.y;
	at = VERTEX.xy;
	vec3 middle = (VIEW_MATRIX * MODEL_MATRIX[3]).xyz;
	float size = INSTANCE_CUSTOM.x * -middle.z / max(0.4, -middle.z);
	VERTEX = middle + vec3(VERTEX.xy * size, 0.0);
}

void fragment() {
	float soft = 1.0 - smoothstep(glow * 0.12, 0.5, length(at));
	float alpha = look.a * soft * soft;
	ALBEDO = look.rgb * alpha;
	ALPHA = alpha * (1.0 - glow);
}
