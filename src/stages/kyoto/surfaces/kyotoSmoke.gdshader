shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"
#include "noise.gdshaderinc"

void fragment() {
	float rise = UV.y * 2.6 - city_time * 0.55;
	float bend = (noise(vec2(rise, 3.0)) - 0.5) * 0.75 * UV.y;
	float off = abs(UV.x - 0.5 - bend) / (0.05 + UV.y * 0.3);
	float curl = noise(vec2(UV.x * 7.0 - bend * 5.0, rise * 2.2)) * 0.65 + noise(vec2(UV.x * 15.0, rise * 5.0)) * 0.35;
	ALBEDO = vec3(1.0, 0.93, 0.85) * (0.25 + 0.75 * day_level);
	ALPHA = (1.0 - smoothstep(0.1, 1.0, off)) * smoothstep(0.25, 0.75, curl) * smoothstep(0.0, 0.12, UV.y) * (1.0 - smoothstep(0.35, 1.0, UV.y)) * 0.5;
}
