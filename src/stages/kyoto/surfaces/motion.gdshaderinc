vec3 breeze(vec3 p, float time) {
	float gust = sin(time * 1.3 + p.z * 0.45 + p.x * 0.6) + 0.5 * sin(time * 2.9 + p.z * 1.1);
	return p + vec3(gust * 0.022 * max(0.0, p.y - 1.5), 0.0, 0.0);
}

vec3 sway(vec3 p, float time) {
	return p + vec3(sin(time * 1.5 + p.z * 0.35) * 0.06, 0.0, sin(time * 1.1 + p.z * 0.35) * 0.04);
}

vec3 billow(vec3 p, float height, float time) {
	float loose = pow(1.0 - height, 1.4);
	float across = sin(time * 1.7 + p.z * 2.4 + p.x * 0.7 - loose * 1.6) * 0.1;
	float along = sin(time * 2.1 + p.x * 2.4 + p.z * 0.7 - loose * 1.6) * 0.13;
	return p + vec3(across, 0.0, along) * loose;
}
