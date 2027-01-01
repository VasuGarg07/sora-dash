shader_type sky;

uniform sampler2D panorama : filter_linear, repeat_enable;

void sky() {
	COLOR = textureLod(panorama, vec2(atan(EYEDIR.z, EYEDIR.x) / TAU + 0.5, acos(EYEDIR.y) / PI), 0.0).rgb;
}
