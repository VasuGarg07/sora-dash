shader_type spatial;
render_mode unshaded;
#include "res://src/render/world.gdshaderinc"

uniform sampler2D map : source_color, repeat_disable, filter_linear_mipmap_anisotropic;
uniform vec3 tint = vec3(1.0);

void fragment() {
	ALBEDO = texture(map, vec2(UV.x, 1.0 - UV.y)).rgb * tint;
	FOG = world_fog(VERTEX);
}
