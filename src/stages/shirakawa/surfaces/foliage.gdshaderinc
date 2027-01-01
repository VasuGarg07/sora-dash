#define HAS_MAP
#define CUTOUT
#define LEAF
#define WRAP repeat_disable

float leaf_cover(float alpha, vec2 texel) {
	vec2 right = dFdx(texel), down = dFdy(texel);
	float far = max(0.0, 0.5 * log2(max(dot(right, right), dot(down, down))));
	return min(1.0, alpha * (1.0 + far * 0.55));
}

#define SURFACE \
	vec3 ahead = -(INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz; \
	extra += base.rgb * sun_glow * (0.15 + pow(max(0.0, dot(ahead, sun_way)), 5.0)); \
	base.a = leaf_cover(base.a, uv * vec2(textureSize(map, 0)));

#ifndef SHADE_SHARE
#define SHADE_SHARE 0.5
#endif

float leaf_lot(vec3 normal) {
	return fract(dot(normal, vec3(37.3, 61.7, 23.9)));
}

#ifdef REACH
#define MOTION \
	float gust = sin(city_time * 1.5 + VERTEX.x * 0.32 + VERTEX.z * 0.45) + 0.4 * sin(city_time * 3.7 + VERTEX.x * 1.7); \
	VERTEX.x += gust * REACH * fract(UV.y * 2.0); \
	if (IN_SHADOW_PASS && leaf_lot(NORMAL) > SHADE_SHARE) VERTEX = vec3(0.0);
#else
#define MOTION if (IN_SHADOW_PASS && leaf_lot(NORMAL) > SHADE_SHARE) VERTEX = vec3(0.0);
#endif
#include "res://src/render/lit.gdshaderinc"
