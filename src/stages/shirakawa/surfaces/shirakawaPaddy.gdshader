shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define FLOW 0.0
#define STRETCH 1.0
#define FOAM 0.0
#define FLATNESS 14.0
#define GRAZE 0.6
#include "res://src/stages/shirakawa/surfaces/water.gdshaderinc"
