// SailorLabs Bioluminescent Plankton Particle Shader
// Vertex and Fragment stages for floating glowing plankton micro-fauna.

#ifdef VERTEX_SHADER

uniform float uTime;
uniform float uSize;

attribute float aSeed;
attribute float aSpeed;

varying vec2 vUv;
varying float vPulse;
varying vec3 vColor;

void main() {
    vUv = uv;

    // Organic harmonic wave pulsing
    float t = uTime * (0.8 + aSpeed * 0.6) + aSeed * 6.28318;
    vPulse = 0.6 + 0.4 * sin(t * 2.5);

    // Subtle drift displacement
    vec3 displacedPos = position;
    displacedPos.x += sin(t * 0.7) * 0.4;
    displacedPos.y += cos(t * 1.1) * 0.25;
    displacedPos.z += sin(t * 0.9) * 0.4;

    vec4 mvPosition = modelViewMatrix * vec4(displacedPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
}

#endif

#ifdef FRAGMENT_SHADER

uniform vec3 uColor;
uniform float uOpacity;

varying vec2 vUv;
varying float vPulse;

void main() {
    // Radial soft bloom glow from center
    vec2 coord = vUv - vec2(0.5);
    float dist = length(coord) * 2.0;

    if (dist > 1.0) {
        discard;
    }

    // Exponential falloff for radiant bioluminescent glow
    float glow = exp(-dist * 2.8) * vPulse;
    float core = smoothstep(0.3, 0.0, dist) * 0.8;

    vec3 cyanGlow = uColor * (glow + core);
    float alpha = clamp(glow * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(cyanGlow, alpha);
}

#endif
