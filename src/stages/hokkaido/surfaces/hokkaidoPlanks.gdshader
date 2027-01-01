shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define HAS_MAP
#define HAS_BUMP
#include "res://src/stages/hokkaido/lamp.gdshaderinc"
#define SURFACE extra += base.rgb * lamp_warmth(home, NORMAL, VIEW_MATRIX, lamp_level);
#include "res://src/render/lit.gdshaderinc"
