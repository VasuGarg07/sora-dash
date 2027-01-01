shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define MOTION mat2 turn = tipping(city_time); VERTEX.yz = PIVOT + turn * (VERTEX.yz - PIVOT); NORMAL.yz = turn * NORMAL.yz;

const vec2 PIVOT = vec2(0.85, 2.2);

mat2 tipping(float time) {
	float beat = fract(time * 0.16);
	float tip = smoothstep(0.7, 0.78, beat) * (1.0 - smoothstep(0.86, 0.98, beat)) * 0.75 - 0.3;
	return mat2(vec2(cos(tip), sin(tip)), vec2(-sin(tip), cos(tip)));
}

#include "res://src/render/lit.gdshaderinc"
