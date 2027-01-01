shader_type spatial;
render_mode unshaded, cull_disabled;
#include "res://src/render/world.gdshaderinc"

void fragment() {
	ALBEDO = COLOR.rgb * day_level;
	FOG = world_fog(VERTEX);
}
