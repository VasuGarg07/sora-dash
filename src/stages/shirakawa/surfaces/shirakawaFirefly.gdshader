shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, shadows_disabled;
#define LEVEL night_level * night_level * 2.6 * smoothstep(-0.5, 0.9, sin(city_time * 1.4 + NORMAL.x * 40.0))
#define DRIFT sin(city_time * (0.5 + abs(NORMAL.zxy)) + NORMAL * 30.0) * vec3(0.7, 0.35, 0.7)
#include "res://src/stages/shirakawa/surfaces/glow.gdshaderinc"
