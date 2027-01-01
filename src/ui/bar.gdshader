shader_type canvas_item;

uniform vec2 size = vec2(100.0, 20.0);
uniform float fill = 0.0;
uniform float ghost = 0.0;
uniform bool pill = false;
uniform bool stripes = false;
uniform float css_pixel = 1.0;
uniform float tint_at[3];
uniform vec4 tint[3] : source_color;
uniform float sheen_at[4];
uniform vec4 sheen[4] : source_color;

varying vec2 place;

void vertex() {
	place = VERTEX;
}

float edge(vec2 p, vec2 extent, float corner) {
	vec2 q = abs(p) - extent + corner;
	return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - corner;
}

vec4 ramp(vec4 first, vec4 second, float from, float to, float at) {
	return mix(first, second, clamp((at - from) / max(to - from, 0.0001), 0.0, 1.0));
}

void fragment() {
	float grain = max(length(vec2(dFdx(place.x), dFdy(place.x))), 0.0001);
	vec2 extent = size * 0.5, p = place - extent;
	float inside = clamp(0.5 - edge(p, extent, extent.y) / grain, 0.0, 1.0);
	float share = max(fill, 0.0001), x = place.x / share;
	float filled = clamp(0.5 + (fill * size.x - place.x) / grain, 0.0, 1.0);
	if (pill) {
		float d = edge(vec2(x - extent.x, p.y), extent, extent.y);
		filled = clamp(0.5 - d / max(length(vec2(dFdx(d), dFdy(d))), 0.0001), 0.0, 1.0);
	}
	filled *= step(0.0005, fill);
	vec2 spot = vec2(x, place.y) / size;
	vec4 color = ramp(ramp(tint[0], tint[1], tint_at[0], tint_at[1], spot.x), tint[2], tint_at[1], tint_at[2], spot.x);
	if (stripes) {
		vec2 q = vec2(x - extent.x - fract(TIME / 0.7) * 31.0583 * css_pixel, p.y) / css_pixel;
		float along = mod(dot(q, vec2(0.96593, 0.25882)) + 15.0, 30.0), soften = grain / css_pixel * 0.5 / share;
		float band = smoothstep(-soften, soften, along) - smoothstep(14.0 - soften, 14.0 + soften, along) + smoothstep(30.0 - soften, 30.0 + soften, along);
		color.rgb = mix(color.rgb, vec3(1.0), 0.24 * band);
	}
	vec4 gleam = sheen[0];
	for (int i = 1; i < 4; i++)
		gleam = ramp(gleam, sheen[i], sheen_at[i - 1], sheen_at[i], spot.y);
	color.rgb = mix(color.rgb, gleam.rgb, gleam.a);
	float trail = clamp(0.5 + (ghost * size.x - place.x) / grain, 0.0, 1.0) * step(0.0005, ghost);
	float alpha = filled + trail * (1.0 - filled);
	COLOR *= vec4((color.rgb * filled + vec3(trail * (1.0 - filled))) / max(alpha, 0.0001), alpha * inside);
}
