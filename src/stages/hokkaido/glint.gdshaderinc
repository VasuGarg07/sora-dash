float snow_glint(vec3 place, float away, float time) {
	vec2 spot = place.xz * 38.0 + place.y * 21.0;
	float spark = fract(sin(dot(floor(spot), vec2(12.9898, 78.233))) * 43758.5453);
	float dot_shape = 1.0 - smoothstep(0.3, 0.5, length(fract(spot) - 0.5));
	return 1.6 * step(0.992, spark) * dot_shape * pow(0.5 + 0.5 * sin(time * 2.0 + spark * 5000.0), 6.0) * (1.0 - smoothstep(4.0, 20.0, away));
}
