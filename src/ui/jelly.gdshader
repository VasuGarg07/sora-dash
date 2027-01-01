shader_type canvas_item;

uniform float height = 92.0;

varying float fall;

void vertex() {
	fall = VERTEX.y / height;
}

vec3 blend(vec3 first, vec3 second, float from, float to, float at) {
	return mix(first, second, clamp((at - from) / (to - from), 0.0, 1.0));
}

void fragment() {
	vec3 color = blend(vec3(1.0, 0.992, 0.941), vec3(1.0, 0.894, 0.541), 0.22, 0.45, fall);
	color = blend(color, vec3(1.0, 0.753, 0.18), 0.45, 0.47, fall);
	color = blend(color, vec3(1.0, 0.541, 0.165), 0.47, 0.72, fall);
	COLOR.rgb = blend(color, vec3(1.0, 0.353, 0.29), 0.72, 0.9, fall);
}
