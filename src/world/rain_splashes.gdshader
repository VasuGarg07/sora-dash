shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;

uniform float clock = 0.0;
uniform float travelled = 0.0;
uniform vec3 tone = vec3(1.0);
varying vec2 at;
varying float age;
varying float strength;
varying float turn;

const float ROAD_HALF = 3.9;

float hash(float n) {
	return fract(sin(n) * 43758.5453);
}

void vertex() {
	vec4 seed = INSTANCE_CUSTOM;
	float beat = clock / (0.3 + seed.w * 0.16) + seed.y * 7.0, lap = floor(beat);
	age = fract(beat);
	turn = hash(lap + seed.x * 91.0);
	vec3 middle = vec3(
		(hash(lap * 1.7 + seed.x * 57.0) * 2.0 - 1.0) * ROAD_HALF, 0.015,
		mod(hash(lap * 2.3 + seed.z * 83.0) * 26.0 + travelled, 26.0) - 21.0);
	float size = 0.1 + seed.w * 0.12, away = length(CAMERA_POSITION_WORLD - middle);
	vec2 uv = VERTEX.xy + 0.5;
	at = uv * vec2(2.0, 1.0) - vec2(1.0, 0.0);
	strength = (1.0 - smoothstep(10.0, 27.0, away)) * (1.0 - smoothstep(0.55, 1.0, age));
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(middle + INV_VIEW_MATRIX[0].xyz * VERTEX.x * size * 1.7 + vec3(0.0, uv.y * size, 0.0), 1.0);
}

void fragment() {
	float drops = 0.0;
	for (float i = 0.0; i < 6.0; i++) {
		float lean = (i - 2.5) / 2.5 + (fract(turn * (i + 3.0) * 7.0) - 0.5) * 0.4;
		float rise = 2.1 + fract(turn * (i + 1.0) * 13.0) * 1.3;
		vec2 where = vec2(lean * age * 0.85, rise * age - 3.4 * age * age);
		drops += 1.0 - smoothstep(0.01, 0.075, length((at - where) * vec2(1.7, 1.0)));
	}
	float cup = (1.0 - smoothstep(0.0, 0.16, abs(length(at * vec2(1.0, 2.6)) - age * 0.9))) * (1.0 - age) * 0.5;
	ALBEDO = tone;
	ALPHA = min(1.0, drops * 0.5 + cup * 0.7) * strength;
}
