shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled, alpha_to_coverage;
#define HAS_MAP
#define HAS_EMISSIVE
#define CUTOUT
#define WRAP repeat_disable
#define MOTION VERTEX = billow(VERTEX, UV.y, city_time);
#include "motion.gdshaderinc"
#include "res://src/render/lit.gdshaderinc"
