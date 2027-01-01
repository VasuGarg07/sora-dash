shader_type spatial;
render_mode diffuse_lambert, specular_schlick_ggx;
#define MOTION VERTEX.xy += UV * mod(city_time * 1.3, 4.5);
#include "res://src/render/lit.gdshaderinc"
