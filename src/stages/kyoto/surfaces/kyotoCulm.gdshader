shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define HAS_MAP
#define WRAP repeat_disable
#define MOTION VERTEX = breeze(VERTEX, city_time);
#include "motion.gdshaderinc"
#include "res://src/render/lit.gdshaderinc"
