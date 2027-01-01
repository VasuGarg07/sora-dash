shader_type canvas_item;

const int TAPS = 24;

uniform vec2 size = vec2(100.0);
uniform float sigma = 14.0;
uniform float drop = 12.0;

varying vec2 place;
varying vec4 tone;

void vertex() {
	tone = COLOR;
	place = VERTEX / size + 0.5;
}

float inside(vec2 uv) {
	return step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
}

void fragment() {
	vec4 picture = textureLod(TEXTURE, place, 0.0) * inside(place);
	float cast = 0.0, lod = log2(sigma * 0.55 / (size.x * TEXTURE_PIXEL_SIZE.x));
	for (int i = 0; i < TAPS; i++) {
		float reach = sigma * sqrt(-2.0 * log(1.0 - (float(i) + 0.5) / float(TAPS))), turn = float(i) * 2.39996;
		vec2 uv = place + (vec2(cos(turn), sin(turn)) * reach - vec2(0.0, drop)) / size;
		cast += textureLod(TEXTURE, uv, max(lod, 0.0)).a * inside(uv);
	}
	float under = cast / float(TAPS) * 0.55 * (1.0 - picture.a), alpha = picture.a + under;
	COLOR = tone * vec4((picture.rgb * picture.a + vec3(0.047, 0.016, 0.157) * under) / max(alpha, 0.0001), alpha);
}
