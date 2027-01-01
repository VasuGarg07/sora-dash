shader_type canvas_item;

varying vec2 place;

void vertex() {
	place = UV * 2.0 - 1.0;
}

void fragment() {
	float grain = max(length(vec2(dFdx(place.x), dFdy(place.x))), 0.0001);
	vec2 q = abs(place) - 0.8;
	float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - 0.2;
	if (max(place.x, place.y) < 0.8)
		d = max(d, distance(place, vec2(0.8)) - 1.8);
	if (min(place.x, place.y) > -0.8)
		d = max(d, distance(place, vec2(-0.8)) - 1.8);
	vec3 color = mix(vec3(1.0, 0.624, 0.769), vec3(1.0, 0.89, 0.933), clamp((place.x - place.y) * 0.25 + 0.5, 0.0, 1.0));
	COLOR *= vec4(color, clamp(0.5 - d / grain, 0.0, 1.0));
}
