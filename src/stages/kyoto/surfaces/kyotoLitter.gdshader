shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx, cull_disabled, alpha_to_coverage;
#define HAS_MAP
#define CUTOUT
#define LEAF
#define WRAP repeat_disable
#define MOTION VERTEX = PROJECTION_MATRIX[3][3] > 0.5 ? vec3(0.0) : mix(VERTEX, CAMERA_POSITION_WORLD - NODE_POSITION_WORLD, 0.002);
#include "res://src/render/lit.gdshaderinc"
