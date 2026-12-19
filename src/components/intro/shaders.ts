// ============================================================================
// WebGL Shaders for Ink-to-Colour Sakura Bloom + Interactive Pointer Painting
// ============================================================================

export const INK_FLOWER_VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

export const INK_FLOWER_FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uTexture;
  uniform sampler2D uBrushMask;
  uniform vec2 uTexelSize;
  uniform vec2 uOrigin;
  uniform float uProgress;
  uniform float uFadeOut;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    v += 0.65 * noise2D(p);
    v += 0.35 * noise2D(p * 2.13 + vec2(4.2, 1.7));
    return v;
  }

  float sampleLumaAlpha(vec2 uv) {
    vec4 c = texture2D(uTexture, uv);
    float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
    // Transparent pixels act bright (1.0) so silhouette boundary gets clean Sobel ink line
    return mix(1.0, l, c.a);
  }

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    float alpha = tex.a * uFadeOut;
    if (alpha < 0.005) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // 3x3 Sobel edge detection on alpha-masked luminance
    float tl = sampleLumaAlpha(vUv + vec2(-uTexelSize.x,  uTexelSize.y));
    float tc = sampleLumaAlpha(vUv + vec2( 0.0,           uTexelSize.y));
    float tr = sampleLumaAlpha(vUv + vec2( uTexelSize.x,  uTexelSize.y));
    float ml = sampleLumaAlpha(vUv + vec2(-uTexelSize.x,  0.0));
    float mc = sampleLumaAlpha(vUv);
    float mr = sampleLumaAlpha(vUv + vec2( uTexelSize.x,  0.0));
    float bl = sampleLumaAlpha(vUv + vec2(-uTexelSize.x, -uTexelSize.y));
    float bc = sampleLumaAlpha(vUv + vec2( 0.0,          -uTexelSize.y));
    float br = sampleLumaAlpha(vUv + vec2( uTexelSize.x, -uTexelSize.y));

    float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
    float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;
    float edge = clamp(length(vec2(gx, gy)) * 1.45, 0.0, 1.0);

    // Luminance threshold + Sobel edge => charcoal line art on cream
    float lumaThresh = 1.0 - smoothstep(0.32, 0.68, mc);
    float inkDensity = clamp(max(edge * 0.95, lumaThresh * 0.72), 0.0, 1.0);
    vec3 inkColor = mix(vec3(0.973, 0.969, 0.957), vec3(0.067, 0.067, 0.067), inkDensity);

    // Organic noise-warped radial bloom expanding from branch origin
    float n = fbm(vUv * 6.5) * 0.16;
    float dist = distance(vUv, uOrigin) + n - 0.08;
    float maxRadius = 1.48 * uProgress;
    float bloomMask = smoothstep(maxRadius + 0.07, maxRadius - 0.09, dist);
    if (uProgress <= 0.001) {
      bloomMask = 0.0;
    }

    // Interactive pointer brush mask reveals full colour immediately
    float brushMask = texture2D(uBrushMask, vUv).r;
    float colorReveal = clamp(max(bloomMask, brushMask), 0.0, 1.0);

    // Premultiplied alpha composite output
    vec3 finalRgb = mix(inkColor, tex.rgb, colorReveal);
    float inkAlpha = clamp(max(tex.a * 0.25, inkDensity * tex.a), 0.0, 1.0);
    float finalAlpha = mix(inkAlpha, tex.a, colorReveal) * uFadeOut;

    gl_FragColor = vec4(finalRgb * finalAlpha, finalAlpha);
  }
`;
