shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define MOTION VERTEX = sway(VERTEX, city_time);
#include "motion.gdshaderinc"
#include "res://src/render/lit.gdshaderinc"
