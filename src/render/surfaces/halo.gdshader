shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

uniform sampler2D map : source_color, repeat_disable, filter_linear_mipmap;
uniform vec3 tint = vec3(1.0);
uniform float always = 0.0;

void fragment() {
	vec4 light = texture(map, vec2(UV.x, 1.0 - UV.y));
	vec4 haze = world_fog(VERTEX);
	ALBEDO = mix(light.rgb * tint * (always + (1.0 - always) * lamp_level), haze.rgb, haze.a);
	ALPHA = light.a;
	FOG = vec4(0.0);
}
