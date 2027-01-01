global uniform vec3 hemi_sky;
global uniform vec3 hemi_ground;
global uniform vec3 fog_tone;
global uniform vec2 fog_reach;
global uniform float city_time;
global uniform float lamp_level;
global uniform float room_level;
global uniform float day_level;
global uniform float night_level;
global uniform float rain_level;
global uniform float pollen_level;
global uniform float sky_level;
global uniform vec3 smoke_tint;
global uniform vec3 sun_way;
global uniform vec3 sun_glow;
global uniform vec3 sky_top;
global uniform vec3 sky_low;
global uniform vec3 cloud_lit;
global uniform vec3 hill_tint;

vec3 hemisphere(vec3 normal, mat4 inv_view) {
	return mix(hemi_ground, hemi_sky, 0.5 * (inv_view * vec4(normal, 0.0)).y + 0.5);
}

vec4 world_fog(vec3 vertex) {
	return vec4(fog_tone, smoothstep(fog_reach.x, fog_reach.y, -vertex.z));
}
