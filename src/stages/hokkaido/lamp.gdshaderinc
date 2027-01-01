vec3 lamp_warmth(vec3 place, vec3 normal, mat4 view, float level) {
	float warmth = 0.0;
	for (float side = -1.0; side <= 1.0; side += 2.0) {
		vec3 to_lamp = vec3(side * 4.2 - place.x, 3.7 - place.y, 6.0 - mod(place.z, 12.0));
		float facing = max(0.0, dot(normal, normalize((view * vec4(to_lamp, 0.0)).xyz)));
		warmth += (0.05 + 0.95 * facing) / (1.0 + dot(to_lamp, to_lamp) * 0.15);
	}
	return vec3(1.0, 0.5, 0.17) * warmth * level * 2.6;
}
