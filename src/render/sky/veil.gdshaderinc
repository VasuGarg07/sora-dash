uniform sampler2D depth_map : hint_depth_texture, repeat_disable, filter_nearest;

float veil(vec2 screen, mat4 unproject) {
	float depth = texture(depth_map, screen).r;
	vec4 seen = unproject * vec4(screen * 2.0 - 1.0, depth, 1.0);
	return depth <= 0.0 ? 1.0 : smoothstep(138.0, 194.0, -seen.z / seen.w);
}
