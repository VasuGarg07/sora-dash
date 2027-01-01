shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, shadows_disabled;
#include "res://src/render/world.gdshaderinc"

uniform sampler2D map : source_color, repeat_disable, filter_linear_mipmap;

varying vec3 tone;
varying float age;

void vertex() {
	tone = CUSTOM0.rgb;
	age = fract(city_time * 0.09 + NORMAL.x * 7.3);
	VERTEX.xy += (UV - 0.5) * age * 2.2 + vec2(age * age * 2.6 + sin(city_time + age * 6.0) * 0.15, age * 4.6);
}

void fragment() {
	vec4 puff = texture(map, vec2(UV.x, 1.0 - UV.y));
	ALBEDO = puff.rgb * tone * day_level;
	ALPHA = puff.a * smoothstep(0.0, 0.12, age) * (1.0 - age) * 0.5;
	FOG = world_fog(VERTEX);
}
