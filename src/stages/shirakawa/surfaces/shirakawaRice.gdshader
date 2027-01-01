shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled, alpha_to_coverage;
#define REACH 0.06
#include "res://src/stages/shirakawa/surfaces/foliage.gdshaderinc"
