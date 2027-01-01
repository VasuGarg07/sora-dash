shader_type spatial;
render_mode unshaded, depth_draw_never, depth_test_disabled, shadows_disabled, fog_disabled, blend_mix;
#include "res://src/render/sky/veil.gdshaderinc"

uniform sampler2D picture : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
uniform vec3 tint;

void fragment() {
	float up = (1.0 - UV.y) * 260.0 / 140.0;
	vec4 color = texture(picture, vec2(UV.x, 1.0 - up));
	ALBEDO = color.rgb * tint;
	ALPHA = color.a * (1.0 - step(0.999, up)) * veil(SCREEN_UV, INV_PROJECTION_MATRIX);
}
