shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, depth_draw_never, blend_mix;
#define HAS_MAP
#define SEE_THROUGH
#define WRAP repeat_disable
#include "res://src/render/lit.gdshaderinc"
