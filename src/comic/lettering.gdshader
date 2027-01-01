shader_type canvas_item;
render_mode unshaded;

const float SHARPEN = -0.8;

varying vec4 tint;

void vertex() {
	tint = COLOR;
}

void fragment() {
	COLOR = tint * texture(TEXTURE, UV, SHARPEN);
}
