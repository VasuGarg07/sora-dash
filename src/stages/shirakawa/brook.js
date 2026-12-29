export const brookVertex = '#include <begin_vertex>\nspot = position;';

export const brookHelpers = `
  uniform float time;
  uniform vec3 skyHigh, skyLow, hills, sunWay, sunGlow;
  varying vec3 spot;
  vec2 scatter(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  float murmur(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(scatter(i).x, scatter(i + vec2(1, 0)).x, f.x), mix(scatter(i + vec2(0, 1)).x, scatter(i + 1.0).x, f.x), f.y);
  }
  float flowing(vec2 p) {
    return murmur(vec2(p.x * 5.0, p.y * 2.2 - time * 2.4)) * 0.6 + murmur(vec2(p.x * 11.0 + 7.0, p.y * 5.5 - time * 3.8)) * 0.4;
  }
  vec3 pebbles(vec2 p) {
    vec2 cell = floor(p), inside = fract(p), who = vec2(0.0);
    float near = 9.0, next = 9.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
      vec2 at = vec2(x, y), key = scatter(cell + at);
      float far = length(at + key * 0.8 + 0.1 - inside);
      if (far < near) { next = near; near = far; who = key; } else next = min(next, far);
    }
    vec3 stone = mix(vec3(0.05, 0.058, 0.03), vec3(0.17, 0.165, 0.1), who.x * who.x);
    stone = mix(stone, vec3(0.1, 0.13, 0.05), step(0.6, who.y) * 0.7);
    return stone * smoothstep(0.02, 0.24, next - near) * (1.15 - near * 0.6);
  }
`;

export const brookBed = `#include <color_fragment>
  float swirl = flowing(spot.xz);
  vec2 bent = spot.xz + (swirl - 0.5) * vec2(0.1, 0.16);
  float shoal = murmur(spot.xz * vec2(1.4, 0.6));
  diffuseColor.rgb = mix(pebbles(bent * 6.5), pebbles(bent * 3.2 + 4.0), 0.35) * mix(vec3(0.6, 0.86, 0.66), vec3(1.2, 1.25, 0.95), shoal) + vec3(0.004, 0.022, 0.015);`;

export const brookSurface = `
  float lean = flowing(spot.xz + vec2(0.05, 0.0)) - swirl, tilt = flowing(spot.xz + vec2(0.0, 0.08)) - swirl;
  vec3 up = normalize(vec3(lean * 0.7, 1.0, tilt * 0.7));
  vec3 eye = inverseTransformDirection(normalize(vViewPosition), viewMatrix), mirror = reflect(-eye, up);
  vec3 high = mix(skyLow, skyHigh, 0.72);
  high = mix(vec3(dot(high, vec3(0.25, 0.6, 0.15))) * vec3(0.86, 1.04, 1.02), high, 0.5);
  vec3 above = mix(hills * vec3(0.09, 0.15, 0.07), high * 0.85, smoothstep(0.16, 0.46, mirror.y));
  outgoingLight = mix(outgoingLight, above, 0.34 + 0.42 * pow(1.0 - max(0.0, dot(eye, up)), 2.0));
  float side = abs(abs(spot.x) - 4.72), bank = side < 0.5 ? smoothstep(0.16, 0.34, side) : 0.0;
  float froth = smoothstep(0.7, 0.86, murmur(vec2(spot.x * 9.0, spot.z * 4.0 - time * 2.6)) * 0.62 + shoal * 0.22 + bank * 0.17);
  outgoingLight += (skyLow * 0.28 + sunGlow * 0.08) * froth * smoothstep(0.35, 0.7, murmur(spot.xz * 16.0 - vec2(0.0, time * 3.0)));
  outgoingLight += sunGlow * pow(max(0.0, dot(mirror, sunWay)), 90.0) * 0.8;
  #include <opaque_fragment>`;
