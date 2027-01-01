shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define HAS_MAP
#define HAS_BUMP
#define AGED
#include "res://src/render/lit.gdshaderinc"
