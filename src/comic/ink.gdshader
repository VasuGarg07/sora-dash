shader_type canvas_item;
render_mode unshaded;

varying vec4 tint;

float dot_distance(vec2 cell, float row, float rows) {
	float radius = (row < 0.0 || row >= rows) ? -1.0 : 0.52 * (1.0 - row / rows);
	float shift = mod(row, 2.0) * 0.5;
	float column = round(cell.x - shift) + shift;
	return distance(cell, vec2(column, row)) - radius;
}

void vertex() {
	tint = COLOR;
}

void fragment() {
	vec2 blur = vec2(length(vec2(dFdx(UV.x), dFdy(UV.x))), length(vec2(dFdx(UV.y), dFdy(UV.y))));
	if (UV.y < 0.0) {
		vec2 cell = vec2(UV.x, UV.y + 1000.0);
		float rows = tint.a * 32.0;
		float near = min(dot_distance(cell, floor(cell.y), rows), dot_distance(cell, ceil(cell.y), rows));
		COLOR = vec4(mix(vec3(1.0), tint.rgb, clamp(0.5 - near / blur.y, 0.0, 1.0)), 1.0);
	} else {
		float pixel = max(blur.x, 0.0001);
		float cover = clamp((UV.y - abs(UV.x)) / pixel + 0.5, 0.0, 1.0);
		COLOR = vec4(tint.rgb, tint.a * cover * min(1.0, 2.0 * UV.y / pixel));
	}
}
