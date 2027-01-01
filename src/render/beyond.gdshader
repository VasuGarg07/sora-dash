shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#include "res://src/render/world.gdshaderinc"

uniform vec3 low : source_color;
uniform vec3 high : source_color;
uniform float rise = 6.0;
uniform float lumps = 1.0;
uniform float glitter = 0.0;
uniform float travelled = 0.0;
varying vec3 ground;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

float height(vec2 p, float away) {
	float side = smoothstep(27.0, 120.0, abs(p.x)), far = smoothstep(150.0, 192.0, away);
	float roll = noise(p * 0.021) * 0.65 + noise(p * 0.055 + 9.0) * 0.35;
	return -0.35 + max(side * (0.55 + 0.8 * roll), far * 0.85) * rise + noise(p * 0.3) * lumps * max(side, far);
}

void vertex() {
	vec3 world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float away = -world.z;
	vec2 p = vec2(world.x, world.z - travelled);
	VERTEX.y += height(p, away);
	float right = height(p + vec2(2.0, 0.0), away), ahead = height(p + vec2(0.0, 2.0), away - 2.0), here = height(p, away);
	NORMAL = normalize(vec3(here - right, 2.0, here - ahead));
	ground = vec3(p.x, VERTEX.y, p.y);
}

void fragment() {
	float patchy = noise(ground.xz * 0.16) * 0.5 + noise(ground.xz * 0.7) * 0.3 + noise(ground.xz * 2.6) * 0.2;
	ALBEDO = mix(low, high, clamp(patchy * 1.3 - 0.15, 0.0, 1.0));
	ROUGHNESS = mix(0.95, 0.7, glitter);
	EMISSION = ALBEDO * hemisphere(NORMAL, INV_VIEW_MATRIX);
	FOG = vec4(fog_tone, world_fog(VERTEX).a * 0.8);
}
