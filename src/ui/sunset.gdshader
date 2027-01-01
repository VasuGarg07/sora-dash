shader_type canvas_item;

void fragment() {
	float d = length(UV - 0.5) * 1.41421;
	vec3 color = mix(vec3(0.357, 0.227, 0.659), vec3(0.114, 0.078, 0.251), clamp(d / 0.75, 0.0, 1.0));
	COLOR.rgb = color + (fract(52.9829 * fract(dot(FRAGCOORD.xy, vec2(0.06711, 0.00584)))) - 0.5) / 255.0;
}
