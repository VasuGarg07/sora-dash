shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

uniform sampler2D map : source_color, repeat_disable, filter_linear_mipmap;

varying vec3 tone;

void vertex() {
	tone = CUSTOM0.rgb * (0.08 + 0.92 * lamp_level);
}

void fragment() {
	ALBEDO = tone;
	ALPHA = texture(map, UV).a;
}
