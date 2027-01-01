shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, shadows_disabled;
#define LEVEL pollen_level * (0.6 + 0.4 * sin(city_time * 2.0 + NORMAL.x * 50.0))
#define DRIFT sin(city_time * (0.3 + 0.4 * abs(NORMAL.zxy)) + NORMAL * 30.0) * vec3(0.8, 0.5, 0.8)
#include "res://src/stages/shirakawa/surfaces/glow.gdshaderinc"
