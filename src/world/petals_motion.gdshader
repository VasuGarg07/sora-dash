shader_type particles;
render_mode disable_force, disable_velocity, keep_data;

uniform float step_time = 0.0;
uniform float clock = 0.0;
uniform float move = 0.0;
uniform int count = 0;
uniform float fall = 1.0;
uniform float drift = 0.0;
uniform float sway = 0.0;
uniform float lands = 0.0;
uniform float vary = 0.0;
uniform vec3 runner = vec3(0.0, -99.0, 0.0);
uniform vec3 kick_at = vec3(0.0);
uniform int kick_first = 0;
uniform int kick_count = 0;
uniform int kick_seed = 0;

const vec3 AREA = vec3(26.0, 11.0, 40.0);
const float ROAD_HALF = 3.9;
const float AIR_SHARE = 0.25;

float random(int i, int salt) {
	uint n = uint(i) * 1973u + uint(salt) * 9277u + 26699u;
	n = (n << 13u) ^ n;
	n = n * (n * n * 15731u + 789221u) + 1376312589u;
	n = (n ^ (n >> 15u)) * 2246822519u;
	return float((n ^ (n >> 13u)) & 0xffffffu) / 16777216.0;
}

float between(float a, float b, int i, int salt) {
	return mix(a, b, random(i, salt));
}

mat3 turned(vec3 angle) {
	vec3 c = cos(angle), s = sin(angle);
	mat3 rx = mat3(vec3(1.0, 0.0, 0.0), vec3(0.0, c.x, s.x), vec3(0.0, -s.x, c.x));
	mat3 ry = mat3(vec3(c.y, 0.0, -s.y), vec3(0.0, 1.0, 0.0), vec3(s.y, 0.0, c.y));
	mat3 rz = mat3(vec3(c.z, s.z, 0.0), vec3(-s.z, c.z, 0.0), vec3(0.0, 0.0, 1.0));
	return rx * ry * rz;
}

vec3 wake(vec3 at) {
	vec3 d = at - runner;
	if (abs(d.x) > 1.4 || d.z < -1.0 || d.z > 2.2 || d.y > 2.8 || d.y < -0.3) {
		return vec3(0.0);
	}
	float pull = (1.0 - abs(d.x) / 1.4) * min(1.0, move / step_time / 16.0) * step_time;
	return vec3(sign(d.x) * (16.0 - d.z * 11.0), 13.0 - d.y * 4.0, -14.0) * pull;
}

void start() {
	int i = int(INDEX);
	TRANSFORM = mat4(0.0);
	TRANSFORM[3] = vec4(between(-13.0, 13.0, i, 1), between(0.0, AREA.y, i, 2), between(-34.0, 6.0, i, 3), 1.0);
	CUSTOM = vec4(between(1.0, 4.0, i, 4), between(0.0, 6.0, i, 5), between(0.65, 1.4, i, 6), 0.0);
	VELOCITY = vec3(0.0);
}

void process() {
	int i = int(INDEX);
	float tint = between(-1.0, 1.0, i, 7) * vary;
	COLOR = vec4(1.0, 1.0 + tint, 1.0 + tint * 0.6, 1.0);
	if (i >= count) {
		TRANSFORM[0] = vec4(0.0);
		TRANSFORM[1] = vec4(0.0);
		TRANSFORM[2] = vec4(0.0);
	} else if (step_time > 0.0) {
		vec3 at = TRANSFORM[3].xyz, v = VELOCITY;
		float spin = CUSTOM.x, phase = CUSTOM.y, size = CUSTOM.z, rest = CUSTOM.w;
		if ((i - kick_first + count) % count < kick_count) {
			at = kick_at + vec3(between(-0.9, 0.9, i, kick_seed), between(0.05, 0.3, i, kick_seed + 1), between(-0.6, 0.6, i, kick_seed + 2));
			v = vec3(between(-1.8, 1.8, i, kick_seed + 3), between(1.5, 3.6, i, kick_seed + 4), between(-1.0, 1.5, i, kick_seed + 5));
		}
		v += wake(at);
		if (v.y > 0.25) {
			rest = 0.0;
		}
		float flutter = clock * spin * 0.8 + phase;
		at.z += move * (rest > 0.0 ? 1.0 : mix(1.0, AIR_SHARE, smoothstep(0.1, 1.5, at.y)));
		if (rest > 0.0) {
			rest -= step_time;
			if (rest <= 0.0) {
				at.y = AREA.y;
			}
		} else {
			v *= exp(-2.2 * step_time);
			at.y += step_time * (v.y - fall * (0.6 + size * 0.4) * (1.0 - 0.45 * cos(flutter * 2.0)));
			at.x += step_time * (v.x + drift + sin(flutter) * sway);
			at.z += step_time * v.z;
			if (at.y < 0.02) {
				at.y = abs(at.x) < ROAD_HALF ? 0.02 : AREA.y;
				rest = at.y < 1.0 ? lands * size : 0.0;
			}
		}
		at.x -= at.x > 13.0 ? AREA.x : 0.0;
		at.z -= at.z > 2.6 ? AREA.z : 0.0;
		bool resting = rest > 0.0;
		mat3 pose = turned(resting ? vec3(-PI / 2.0, 0.0, phase) : vec3(sin(flutter) * 0.9 + 0.4, phase + clock * 0.6, cos(flutter) * 1.1));
		pose *= size * (resting ? min(1.0, rest * 3.0) : 1.0);
		TRANSFORM = mat4(vec4(pose[0], 0.0), vec4(pose[1], 0.0), vec4(pose[2], 0.0), vec4(at, 1.0));
		VELOCITY = v;
		CUSTOM.w = rest;
	}
}
