shader_type spatial;
render_mode shadows_disabled, ambient_light_disabled, specular_disabled, cull_disabled, alpha_to_coverage;

#define CUTOUT
#include "res://src/player/mtoon_surface.gdshaderinc"
