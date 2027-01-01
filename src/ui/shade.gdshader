shader_type canvas_item;

void fragment() {
	COLOR *= vec4(0.078, 0.035, 0.212, 0.8 * clamp((UV.y - 0.6) / 0.4, 0.0, 1.0));
}
