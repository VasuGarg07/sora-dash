shader_type canvas_item;
render_mode unshaded;

uniform vec4 motion[180];
uniform vec2 look[180];
uniform float tick;

const float SIZE = 12.0;

varying vec2 spot;
varying flat vec4 top;
varying flat vec4 bottom;
varying flat float circle;
varying flat vec4 tint;

void vertex() {
	int index = int(UV.x + 0.5);
	int corner = int(UV.y + 0.5);
	vec4 m = motion[index];
	vec2 at = VERTEX + m.xy * (1.0 - pow(0.9, tick)) * 10.0 + vec2(0.0, 3.0 * tick);
	float wobble = m.z + m.w * tick;
	float tilt = look[index].x + 0.1 * tick;
	vec2 far = at + SIZE * vec2(cos(wobble), sin(wobble));
	float flicker = fract(sin(float(index) * 12.9898 + floor(tick) * 78.233) * 43758.5453) + 2.0;
	vec2 shift = flicker * vec2(cos(tilt), sin(tilt));
	circle = look[index].y;
	tint = vec4(COLOR.rgb, COLOR.a * clamp(1.0 - (tick - 1.0) / 200.0, 0.0, 1.0));
	vec2 low;
	vec2 high;
	if (circle > 0.5) {
		float turn = 0.314159 * wobble;
		top = vec4(at, abs(far - at) * 0.6);
		bottom = vec4(cos(turn), sin(turn), 0.0, 0.0);
		low = at - SIZE;
		high = at + SIZE;
	} else {
		top = floor(vec4(at, far.x, at.y + shift.y));
		bottom = floor(vec4(far + shift, at.x + shift.x, far.y));
		low = min(min(top.xy, top.zw), min(bottom.xy, bottom.zw)) - 1.0;
		high = max(max(top.xy, top.zw), max(bottom.xy, bottom.zw)) + 1.0;
	}
	spot = mix(low, high, vec2(float(corner & 1), float(corner >> 1)));
	VERTEX = spot;
}

float side_of(vec2 from, vec2 to, vec2 at, float turn) {
	vec2 way = to - from;
	return clamp(turn * (way.x * (at.y - from.y) - way.y * (at.x - from.x)) / max(length(way), 0.001) + 0.5, 0.0, 1.0);
}

void fragment() {
	float cover;
	if (circle > 0.5) {
		vec2 from = spot - top.xy;
		vec2 local = vec2(dot(from, bottom.xy), dot(from, vec2(-bottom.y, bottom.x)));
		vec2 radius = max(top.zw, vec2(0.3));
		float ring = length(local / radius);
		cover = clamp((1.0 - ring) * ring / max(length(local / (radius * radius)), 0.0001) + 0.5, 0.0, 1.0) * min(1.0, 2.0 * min(top.z, top.w));
	} else {
		vec2 diagonal_a = bottom.xy - top.xy;
		vec2 diagonal_b = bottom.zw - top.zw;
		float turn = sign(diagonal_a.x * diagonal_b.y - diagonal_a.y * diagonal_b.x);
		float across = side_of(top.xy, top.zw, spot, turn) + side_of(bottom.xy, bottom.zw, spot, turn) - 1.0;
		float along = side_of(top.zw, bottom.xy, spot, turn) + side_of(bottom.zw, top.xy, spot, turn) - 1.0;
		cover = max(across, 0.0) * max(along, 0.0);
	}
	COLOR = vec4(tint.rgb, tint.a * cover);
}
