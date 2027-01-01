shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled, alpha_to_coverage;
#define SHADE_SHARE 0.35
#include "res://src/stages/shirakawa/surfaces/foliage.gdshaderinc"
