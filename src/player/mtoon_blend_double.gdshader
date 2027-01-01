shader_type spatial;
render_mode shadows_disabled, ambient_light_disabled, specular_disabled, cull_disabled, blend_mix, depth_draw_never;

#define BLEND
#include "res://src/player/mtoon_surface.gdshaderinc"
