shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define FLOW 2.6
#define STRETCH 3.5
#define FOAM 0.75
#define FLATNESS 1.6
#define GRAZE 0.25
#include "res://src/stages/shirakawa/surfaces/water.gdshaderinc"
