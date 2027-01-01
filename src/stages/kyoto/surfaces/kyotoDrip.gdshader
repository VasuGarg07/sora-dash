shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;
#include "res://src/render/world.gdshaderinc"
#include "noise.gdshaderinc"

void vertex() {
	if (rain_level < 0.01) VERTEX = vec3(0.0);
}

void fragment() {
	float line = UV.x * 42.0, spot = floor(line);
	float beat = city_time * (1.1 + hash(vec2(spot, 0.0)) * 0.7) + hash(vec2(spot + 4.0, 4.0)) * 5.0;
	float age = fract(beat), drop = 1.0 - age * age, across = abs(fract(line) - 0.5);
	ALBEDO = vec3(0.85, 0.92, 1.0) * (0.4 + 0.6 * day_level);
	ALPHA = (1.0 - smoothstep(0.02, 0.09, across)) * (1.0 - smoothstep(0.0, 0.06, abs(UV.y - drop))) * rain_level * 0.8;
}
