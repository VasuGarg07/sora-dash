shader_type canvas_item;
render_mode unshaded;

const int TAPS = 24;

uniform sampler2D screen : hint_screen_texture, repeat_disable, filter_linear_mipmap;
uniform vec4 shade : source_color = vec4(0.0);
uniform vec2 drop = vec2(0.0);
uniform float sigma = 0.0;
uniform bool shade_only = false;

void fragment() {
	vec4 picture = textureLod(screen, SCREEN_UV, 0.0);
	float cast = 0.0, lod = max(log2(sigma * 0.55), 0.0);
	for (int i = 0; i < TAPS; i++) {
		float reach = sigma * sqrt(-2.0 * log(1.0 - (float(i) + 0.5) / float(TAPS))), turn = float(i) * 2.39996;
		cast += textureLod(screen, SCREEN_UV + (vec2(cos(turn), sin(turn)) * reach - drop) * SCREEN_PIXEL_SIZE, lod).a;
	}
	if (shade_only)
		picture = vec4(0.0);
	float under = cast / float(TAPS) * shade.a * (1.0 - picture.a), alpha = picture.a + under;
	COLOR *= vec4((picture.rgb + shade.rgb * under) / max(alpha, 0.0001), alpha);
}
