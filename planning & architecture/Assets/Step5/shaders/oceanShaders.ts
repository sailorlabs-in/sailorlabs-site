// Exported GLSL shader source code for direct import in React Three Fiber / Three.js
// Avoids bundler configuration issues with raw .glsl file imports.

export const oceanVertexShader = `
uniform float uTime;
uniform vec2 uMouseWave;
uniform float uMouseStrength;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec3 vViewVector;
varying float vMouseDecay;
varying float vMousePhase;

void evaluateWaveOctave(
    float amp, float kx, float kz, float omega, float time,
    vec2 xz, inout float height, inout float slopeX, inout float slopeZ
) {
    float phase = kx * xz.x + kz * xz.y - omega * time;
    float s = sin(phase);
    float c = cos(phase);

    height += amp * s;
    slopeX += amp * kx * c;
    slopeZ += amp * kz * c;
}

void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vec2 xz = worldPosition.xz;

    float height = 0.0;
    float slopeX = 0.0;
    float slopeZ = 0.0;

    // 4 Analytical Wave Components matching PaperBoat.tsx physics
    evaluateWaveOctave(0.35,  0.15,  0.12, 1.4, uTime, xz, height, slopeX, slopeZ);
    evaluateWaveOctave(0.18, -0.22,  0.18, 2.1, uTime, xz, height, slopeX, slopeZ);
    evaluateWaveOctave(0.08,  0.35, -0.28, 3.2, uTime, xz, height, slopeX, slopeZ);
    evaluateWaveOctave(0.04, -0.50,  0.45, 4.8, uTime, xz, height, slopeX, slopeZ);

    // Dynamic mouse wake with exponential distance falloff
    float mouseDist = length(xz - uMouseWave);
    float mouseDecay = exp(-mouseDist * 0.38) * uMouseStrength;
    float mousePhase = mouseDist * 3.2 - uTime * 6.8;
    float mouseRipple = sin(mousePhase) * mouseDecay * 0.5;

    height += mouseRipple;

    vec2 mouseDir = (mouseDist > 1e-4) ? ((xz - uMouseWave) / mouseDist) : vec2(0.0);
    float mouseSlope = (3.2 * cos(mousePhase) - 0.38 * sin(mousePhase)) * mouseDecay * 0.5;
    slopeX += mouseDir.x * mouseSlope;
    slopeZ += mouseDir.y * mouseSlope;

    worldPosition.y += height;

    // Construct analytical surface normal: N = normalize(vec3(-slopeX, 1.0, -slopeZ))
    vec3 calculatedNormal = normalize(vec3(-slopeX, 1.0, -slopeZ));
    vNormal = normalize(normalMatrix * calculatedNormal);
    vWorldPosition = worldPosition.xyz;
    vViewVector = cameraPosition - worldPosition.xyz;
    vMouseDecay = mouseDecay;
    vMousePhase = mousePhase;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const oceanFragmentShader = `
uniform vec3 uLightDirection;
uniform vec3 uLightColor;
uniform float uMouseStrength;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec3 vViewVector;
varying float vMouseDecay;
varying float vMousePhase;

const vec3 C_ABYSS   = vec3(0.01176, 0.02745, 0.07059); // #030712
const vec3 C_SURFACE = vec3(0.03922, 0.09804, 0.18431); // #0A192F
const vec3 C_CYAN    = vec3(0.39216, 1.00000, 0.85490); // #64FFDA
const vec3 C_GRID    = vec3(0.12, 0.35, 0.40);

void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewVector);
    vec3 L = normalize(uLightDirection);
    vec3 H = normalize(L + V);

    float NdotV = max(dot(N, V), 0.0);
    float F0 = 0.03;
    float fresnel = F0 + (1.0 - F0) * pow(1.0 - NdotV, 3.8);

    vec3 waterColor = mix(C_ABYSS, C_SURFACE, smoothstep(0.0, 0.45, fresnel));
    waterColor = mix(waterColor, C_CYAN * 0.85, smoothstep(0.55, 1.0, fresnel));

    // Specular Moonlight Highlight
    float NdotH = max(dot(N, H), 0.0);
    float specularIntensity = pow(NdotH, 96.0);
    vec3 specular = uLightColor * specularIntensity * 1.8;

    // Crest Glow
    float crestGlow = smoothstep(0.4, 0.9, N.y) * 0.06;

    // Bioluminescent Mouse Ripple Ring & Laboratory Grid Illumination
    float rippleGlow = smoothstep(0.05, 0.35, vMouseDecay) * (0.5 + 0.5 * sin(vMousePhase)) * uMouseStrength;
    
    // Subtle underwater coordinate grid revealed by ripples
    vec2 gridCoord = abs(fract(vWorldPosition.xz * 0.4) - 0.5);
    float gridLine = smoothstep(0.46, 0.49, max(gridCoord.x, gridCoord.y));
    vec3 gridIllumination = C_CYAN * gridLine * vMouseDecay * 0.35;

    vec3 finalColor = waterColor + specular + (C_CYAN * (crestGlow + rippleGlow * 0.75)) + gridIllumination;

    gl_FragColor = vec4(finalColor, 0.97);
}
`;

export const particleVertexShader = `
uniform float uTime;
uniform float uSize;

attribute float aSeed;
attribute float aSpeed;

varying vec2 vUv;
varying float vPulse;

void main() {
    vUv = uv;
    float t = uTime * (0.8 + aSpeed * 0.6) + aSeed * 6.28318;
    vPulse = 0.6 + 0.4 * sin(t * 2.5);

    vec3 displacedPos = position;
    displacedPos.x += sin(t * 0.7) * 0.4;
    displacedPos.y += cos(t * 1.1) * 0.25;
    displacedPos.z += sin(t * 0.9) * 0.4;

    vec4 mvPosition = modelViewMatrix * vec4(displacedPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
}
`;

export const particleFragmentShader = `
uniform vec3 uColor;
uniform float uOpacity;

varying vec2 vUv;
varying float vPulse;

void main() {
    vec2 coord = vUv - vec2(0.5);
    float dist = length(coord) * 2.0;

    if (dist > 1.0) {
        discard;
    }

    float glow = exp(-dist * 2.8) * vPulse;
    float core = smoothstep(0.3, 0.0, dist) * 0.8;

    vec3 cyanGlow = uColor * (glow + core);
    float alpha = clamp(glow * uOpacity, 0.0, 1.0);

    gl_FragColor = vec4(cyanGlow, alpha);
}
`;
