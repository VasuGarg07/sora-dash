shader_type canvas_item;

uniform vec2 size = vec2(100.0);
uniform float radius = 26.0;
uniform float sweep = -0.4;

varying vec2 place;

void vertex() {
	place = VERTEX;
}

float cover(vec2 p, vec2 extent, float corner, float grain) {
	corner = min(corner, min(extent.x, extent.y));
	vec2 q = abs(p) - extent + corner;
	return clamp(0.5 - (min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - corner) / grain, 0.0, 1.0);
}

void fragment() {
	float grain = max(length(vec2(dFdx(place.x), dFdy(place.x))), 0.0001);
	vec2 extent = size * 0.5, p = place - extent;
	vec2 from = vec2(14.0, 7.0), to = vec2(size.x - 14.0, size.y * 0.44);
	float gloss = cover(place - (from + to) * 0.5, (to - from) * 0.5, 16.0, grain);
	gloss *= mix(0.75, 0.12, clamp((place.y - from.y) / (to.y - from.y), 0.0, 1.0));
	float x = place.x + 0.36397 * p.y - sweep * size.x;
	float streak = clamp(0.5 + x / grain, 0.0, 1.0) * clamp(0.5 + (size.x * 0.22 - x) / grain, 0.0, 1.0) * 0.55;
	COLOR *= vec4(vec3(1.0), (1.0 - (1.0 - gloss) * (1.0 - streak)) * cover(p, extent, radius, grain));
}
