shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;

uniform float clock = 0.0;
uniform float travelled = 0.0;
uniform float speed = 0.0;
uniform vec3 tone = vec3(1.0);
varying vec2 at;
varying float strength;

void vertex() {
	vec4 seed = INSTANCE_CUSTOM;
	float fall = 2.3 + seed.w * 2.2, turn = clock * (0.6 + seed.x) + seed.y * 40.0;
	vec3 middle = vec3(
		mod(seed.x * 30.0 + clock * (0.4 + seed.w * 0.5) + sin(turn) * 0.45, 30.0) - 15.0,
		12.0 - mod(seed.y * 12.0 + clock * fall + sin(turn * 1.7) * 0.12, 12.0),
		mod(seed.z * 46.0 + travelled + cos(turn) * 0.35, 46.0) - 39.0);
	vec3 to_eye = CAMERA_POSITION_WORLD - middle, velocity = vec3(0.5 + cos(turn) * 0.4, -fall, speed);
	float away = length(to_eye), size = max(0.02 + pow(seed.w, 3.0) * 0.05, away * 0.0016);
	vec3 side = normalize(cross(velocity, to_eye)), along = normalize(cross(to_eye, side));
	float stretch = size + length(cross(velocity, normalize(to_eye))) * 0.007;
	at = VERTEX.xy * 2.0;
	strength = (0.6 + seed.x * 0.4) * smoothstep(0.5, 2.2, away) * (1.0 - smoothstep(26.0, 42.0, away));
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(middle + side * size * at.x + along * stretch * at.y, 1.0);
}

void fragment() {
	ALBEDO = tone;
	ALPHA = strength * (1.0 - smoothstep(0.25, 1.0, length(at)));
}
