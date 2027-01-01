shader_type canvas_item;

const int OUTER = 5;
const int INNER = 3;
const int STOPS = 4;

uniform vec2 size = vec2(100.0);
uniform float radius = 0.0;
uniform float slant = 0.0;
uniform float lip = 0.0;
uniform float grey = 0.0;
uniform float gloss = 0.0;
uniform bool coin = false;
uniform float accent_width = 0.0;
uniform vec4 accent : source_color = vec4(1.0);
uniform int stops = 0;
uniform float stop_at[STOPS];
uniform vec4 stop_color[STOPS] : source_color;
uniform int inners = 0;
uniform vec4 inner[INNER];
uniform vec4 inner_color[INNER] : source_color;
uniform int outers = 0;
uniform vec4 outer[OUTER];
uniform vec4 outer_color[OUTER] : source_color;

varying vec2 place;

void vertex() {
	place = VERTEX;
}

float edge(vec2 p, vec2 extent, float corner) {
	corner = min(corner, min(extent.x, extent.y));
	vec2 q = abs(p) - extent + corner;
	return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - corner;
}

vec2 erf(vec2 x) {
	vec2 s = sign(x), a = abs(x);
	x = 1.0 + (0.278393 + (0.230389 + 0.078108 * (a * a)) * a) * a;
	x *= x;
	return s - s / (x * x);
}

float soft(vec2 p, vec2 extent, float corner, float sigma) {
	corner = min(corner, min(extent.x, extent.y));
	float low = p.y - extent.y, high = p.y + extent.y;
	float from = clamp(-3.0 * sigma, low, high), to = clamp(3.0 * sigma, low, high);
	float stride = (to - from) / 8.0, y = from + stride * 0.5, sum = 0.0;
	for (int i = 0; i < 8; i++) {
		float delta = min(extent.y - corner - abs(p.y - y), 0.0);
		float curved = extent.x - corner + sqrt(max(0.0, corner * corner - delta * delta));
		vec2 span = 0.5 + 0.5 * erf((p.x + vec2(-curved, curved)) * (sqrt(0.5) / sigma));
		sum += (span.y - span.x) * exp(-y * y / (2.0 * sigma * sigma)) / (2.5066 * sigma) * stride;
		y += stride;
	}
	return sum;
}

void over(inout vec4 under, vec4 top, float cover) {
	top.a *= cover;
	under = vec4(top.rgb * top.a + under.rgb * (1.0 - top.a), top.a + under.a * (1.0 - top.a));
}

vec4 gradient(float y) {
	vec4 color = stop_color[0];
	for (int i = 1; i < stops; i++)
		color = mix(color, stop_color[i], clamp((y - stop_at[i - 1]) / max(stop_at[i] - stop_at[i - 1], 0.0001), 0.0, 1.0));
	return color;
}

vec4 coin_face(vec2 spot, float grain) {
	float d = distance(spot, vec2(0.34, 0.26)) / 0.9916;
	vec3 gold = mix(vec3(1.0, 0.984, 0.839), vec3(1.0, 0.835, 0.247), clamp(d / 0.38, 0.0, 1.0));
	gold = mix(gold, vec3(0.91, 0.541, 0.031), clamp((d - 0.38) / 0.44, 0.0, 1.0));
	float hole = 1.0 - smoothstep(0.17, 0.19, distance(spot, vec2(0.5)) / 0.7071);
	return vec4(mix(gold, vec3(0.42, 0.227, 0.0), hole), 1.0);
}

void fragment() {
	float grain = max(length(vec2(dFdx(place.x), dFdy(place.x))), 0.0001);
	vec2 extent = size * 0.5, p = place - extent;
	p.x += slant * p.y;
	vec2 spot = (p + extent) / size;
	vec4 result = vec4(0.0);
	for (int i = outers - 1; i >= 0; i--) {
		vec4 ring = outer[i];
		vec2 q = p - vec2(0.0, ring.x + ring.w * lip);
		float cover = ring.y > 0.0
			? soft(q, extent + ring.z, radius + ring.z, ring.y * 0.5)
			: clamp(0.5 - edge(q, extent + ring.z, radius + ring.z) / grain, 0.0, 1.0);
		over(result, outer_color[i], cover);
	}
	float body = clamp(0.5 - edge(p, extent, radius) / grain, 0.0, 1.0);
	if (body > 0.0) {
		vec4 face = coin ? coin_face(spot, grain / size.x) : gradient(spot.y);
		over(face, accent, clamp(0.5 - (p.x + extent.x - accent_width) / grain, 0.0, 1.0) * step(0.001, accent_width));
		float shine = length((spot - vec2(0.5, 0.17)) / vec2(0.7, 0.42));
		over(face, vec4(1.0), gloss * clamp(1.0 - shine / 0.72, 0.0, 1.0));
		for (int i = inners - 1; i >= 0; i--) {
			vec4 ring = inner[i];
			vec2 q = p - vec2(0.0, ring.x);
			float cover = ring.y > 0.0
				? 1.0 - soft(q, extent - ring.z, radius - ring.z, ring.y * 0.5)
				: clamp(0.5 + edge(q, extent - ring.z, radius - ring.z) / grain, 0.0, 1.0);
			over(face, inner_color[i], cover);
		}
		over(result, face, body);
	}
	result.rgb /= max(result.a, 0.0001);
	result.rgb = mix(result.rgb, vec3(dot(result.rgb, vec3(0.2126, 0.7152, 0.0722))), grey);
	COLOR *= result;
}
