shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled;
#define LEAF
#define MOTION float gust = sin(city_time * 2.1 + VERTEX.x * 0.8 + VERTEX.z * 0.6) + 0.45 * sin(city_time * 5.3 + VERTEX.x * 3.1 + VERTEX.y * 2.0); VERTEX += vec3(gust, gust * 0.35, gust * 0.7) * 0.13 * smoothstep(0.3, 6.0, VERTEX.y);
#include "res://src/render/lit.gdshaderinc"
