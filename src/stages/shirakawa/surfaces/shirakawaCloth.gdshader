shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled;
#define MOTION VERTEX.yz += vec2(0.08, 0.17) * sin(city_time * 4.5 - VERTEX.x * 2.6 + VERTEX.y);
#include "res://src/render/lit.gdshaderinc"
