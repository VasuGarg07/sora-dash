shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, depth_draw_never, blend_mix;
#define HAS_MAP
#define SEE_THROUGH
#define WRAP repeat_disable
#include "res://src/stages/hokkaido/lamp.gdshaderinc"
#define SURFACE extra += base.rgb * lamp_warmth(vec3(home.x, 0.0, home.z), NORMAL, VIEW_MATRIX, lamp_level);
#include "res://src/render/lit.gdshaderinc"
