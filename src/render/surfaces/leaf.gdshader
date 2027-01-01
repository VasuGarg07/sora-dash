shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled, alpha_to_coverage;
#define HAS_MAP
#define CUTOUT
#define LEAF
#define WRAP repeat_disable
#include "res://src/render/lit.gdshaderinc"
