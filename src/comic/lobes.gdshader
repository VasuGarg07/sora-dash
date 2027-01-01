shader_type canvas_item;
render_mode unshaded;

uniform vec3 circles[7];
uniform float outline;

const vec3 INK = vec3(0.1137, 0.1020, 0.2902);
const vec3 SHADE = vec3(0.7216, 0.7020, 1.0);

varying vec2 spot;

float cloud(vec2 at, int from, int to) {
	float near = 1e5;
	for (int i = from; i < to; i++) {
		near = min(near, distance(at, circles[i].xy) - circles[i].z);
	}
	return near;
}

vec4 puff(vec2 at, int from, int to, float side) {
	float edge = cloud(at, from, to);
	float light = cloud(at + vec2(side * 4.0, 7.0), from, to);
	vec3 body = mix(SHADE, vec3(1.0), clamp(0.5 - light, 0.0, 1.0));
	return vec4(mix(INK, body, clamp(0.5 - edge, 0.0, 1.0)), clamp(0.5 + outline - edge, 0.0, 1.0));
}

void vertex() {
	spot = VERTEX;
}

void fragment() {
	vec4 left = puff(spot, 0, 3, -1.0);
	vec4 right = puff(spot, 3, 7, 1.0);
	COLOR = left.a > right.a ? left : right;
}
