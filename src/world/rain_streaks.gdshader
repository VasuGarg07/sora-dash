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
	float fall = 13.0 + seed.w * 9.0, blur = 0.014 + seed.w * 0.024;
	vec3 velocity = vec3(1.1 + seed.x * 0.9, -fall, speed);
	vec3 middle = vec3(
		mod(seed.x * 28.0 + clock * velocity.x, 28.0) - 14.0,
		12.0 - mod(seed.y * 12.0 + clock * fall, 12.0),
		mod(seed.z * 44.0 + travelled, 44.0) - 37.0);
	vec3 to_eye = CAMERA_POSITION_WORLD - middle;
	float away = length(to_eye), wide = 0.0045 + seed.w * 0.004, seen = max(wide, away * 0.0011);
	vec3 across = normalize(cross(velocity, to_eye));
	at = VERTEX.xy + 0.5;
	strength = (0.24 + seed.w * 0.38) * mix(1.0, wide / seen, 0.6) * smoothstep(0.7, 2.6, away) * (1.0 - smoothstep(22.0, 40.0, away));
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(middle + velocity * blur * VERTEX.y + across * seen * 2.0 * VERTEX.x, 1.0);
}

void fragment() {
	float side = 1.0 - abs(at.x * 2.0 - 1.0);
	ALBEDO = tone;
	ALPHA = strength * side * (1.0 - smoothstep(0.75, 1.0, at.y)) * smoothstep(0.0, 0.6, at.y);
}
