#[compute]
#version 450
#include "shared.glslinc"
layout(local_size_x = 8, local_size_y = 8) in;
layout(set = 0, binding = 1) uniform sampler2D scene;
layout(set = 0, binding = 2) uniform sampler2D depths;
layout(set = 0, binding = 3, rgba16f) uniform restrict writeonly image2D result;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

float depth_at(vec2 uv) {
	return textureLod(depths, flip(uv), 0.0).r;
}

vec3 view_at(vec2 uv) {
	vec4 p = frame.unproject * vec4(flip(uv) * 2.0 - 1.0, depth_at(uv), 1.0);
	return p.xyz / p.w;
}

vec2 to_screen(vec3 p) {
	vec4 c = frame.project * vec4(p, 1.0);
	return flip(c.xy / c.w * 0.5 + 0.5);
}

vec3 rings(vec2 p, float size, float salt) {
	vec2 cell = floor(p / size), inside = fract(p / size) - 0.5;
	float beat = frame.rain_time * 1.35 + hash(cell + salt) * 9.0, age = fract(beat);
	vec2 middle = (vec2(hash(cell + floor(beat) + salt), hash(cell - floor(beat) + salt)) - 0.5) * 0.4;
	vec2 away = inside - middle;
	float far = length(away), edge = far - age * 0.3;
	float wave = sin(edge * 70.0) * exp(-abs(edge) * 26.0) * (1.0 - age) * (1.0 - age);
	return vec3(away / max(far, 0.01), 1.0) * wave * step(hash(cell + salt + 5.0), 0.35 + frame.rain * 0.5);
}

vec3 reflect_road(vec3 base, vec2 uv) {
	if (frame.wet < 0.01 || depth_at(uv) <= 0.0) return base;
	vec3 from = view_at(uv);
	vec3 world = (frame.to_world * vec4(from, 1.0)).xyz;
	float road = step(abs(world.x), frame.half_width) * (1.0 - smoothstep(0.02, 0.05, abs(world.y))) * (1.0 - smoothstep(25.0, 60.0, -from.z));
	if (road < 0.01) return base;
	vec2 ground = vec2(world.x, world.z - frame.travelled);
	float damp = noise(ground * vec2(0.75, 0.32)) * 0.65 + noise(ground * vec2(2.1, 1.1)) * 0.35;
	float puddle = smoothstep(0.5, 0.6, damp);
	vec2 ripple = (vec2(noise(ground * 9.0), noise(ground * 9.0 + 40.0)) - 0.5) * mix(0.05, 0.008, puddle);
	if (frame.rain > 0.0) {
		float near = (1.0 - smoothstep(6.0, 24.0, -from.z)) * road;
		vec3 ring = (rings(ground, 0.42, 1.0) + rings(ground + 0.21, 0.31, 9.0)) * near;
		ripple += ring.xy * mix(0.05, 0.16, puddle);
		base *= 1.0 + ring.z * mix(0.35, 0.8, puddle);
		base += vec3(0.5, 0.56, 0.68) * max(ring.z, 0.0) * 0.3 * frame.wet;
	}
	vec3 up = normalize(mat3(frame.to_view) * normalize(vec3(ripple.x, 1.0, ripple.y)));
	vec3 sight = normalize(from), ray = reflect(sight, up);
	float reach = 0.12, last = 0.0;
	vec2 hit = vec2(-1.0);
	for (int i = 0; i < 26; i++) {
		vec3 p = from + ray * reach;
		vec2 spot = to_screen(p);
		if (p.z > -0.1 || spot.x < 0.0 || spot.x > 1.0 || spot.y > 1.0) break;
		float gap = view_at(spot).z - p.z;
		if (gap > 0.0 && gap < 0.35 + reach * 0.22) {
			float near = last, far = reach;
			for (int j = 0; j < 5; j++) {
				float middle = (near + far) * 0.5;
				vec3 q = from + ray * middle;
				if (view_at(to_screen(q)).z > q.z) far = middle; else near = middle;
			}
			hit = to_screen(from + ray * far);
			break;
		}
		last = reach;
		reach *= 1.26;
	}
	if (hit.x < 0.0) return base;
	float spread = mix(0.012, 0.0015, puddle);
	vec3 seen = vec3(0.0);
	for (int i = -2; i <= 2; i++) seen += textureLod(scene, flip(hit + vec2(0.0, float(i) * spread)), 0.0).rgb;
	seen = min(seen / 5.0, vec3(3.0));
	float graze = 0.3 + 0.7 * pow(1.0 - max(0.0, dot(-sight, up)), 2.0);
	vec2 rim = smoothstep(vec2(0.0), vec2(0.08), hit) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - hit);
	return mix(base, seen, mix(0.22, 0.85, puddle) * graze * rim.x * rim.y * road * frame.wet);
}

void main() {
	ivec2 spot = ivec2(gl_GlobalInvocationID.xy);
	vec2 uv = flip((vec2(spot) + 0.5) / frame.size);
	vec3 color = textureLod(scene, flip(uv), 0.0).rgb;
	imageStore(result, spot, vec4(reflect_road(color, uv), 1.0));
}
