shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define MOTION \
	float turn = city_time * 0.6; \
	mat2 spin = mat2(vec2(cos(turn), sin(turn)), vec2(-sin(turn), cos(turn))); \
	NORMAL.xy = spin * NORMAL.xy; \
	VERTEX.xy += spin * UV - UV;
#include "res://src/render/lit.gdshaderinc"
