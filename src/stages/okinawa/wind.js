const time = { value: 0 };
export const blow = (dt) => (time.value += dt);

export function windy(surface, amount) {
  const { material } = surface, before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms.windTime = time;
    shader.vertexShader = `uniform float windTime;\n${shader.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      float gust = sin(windTime * 2.1 + position.x * 0.8 + position.z * 0.6) + 0.45 * sin(windTime * 5.3 + position.x * 3.1 + position.y * 2.0);
      transformed += vec3(gust, gust * 0.35, gust * 0.7) * ${amount.toFixed(3)} * smoothstep(0.3, 6.0, position.y);`);
  };
  material.customProgramCacheKey = () => `okinawa-wind-${amount}-${before}`;
  return surface;
}
