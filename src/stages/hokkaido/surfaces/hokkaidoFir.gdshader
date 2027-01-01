shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled, alpha_to_coverage;
#define HAS_MAP
#define CUTOUT
#define LEAF
#define WRAP repeat_disable
#include "res://src/stages/hokkaido/lamp.gdshaderinc"
#define HELPERS varying vec3 warmth;
#define MOTION warmth = lamp_warmth(home, NORMAL, mat4(1.0), lamp_level);
#define SURFACE extra += base.rgb * warmth;
#include "res://src/render/lit.gdshaderinc"
