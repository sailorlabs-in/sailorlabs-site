// Exported GLSL shader source code for direct import in React Three Fiber / Three.js
// Avoids bundler configuration issues with raw .glsl file imports.

export const oceanVertexShader = `
uniform float uTime;
uniform vec2 uMouseWave;
uniform float uMouseStrength;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec3 vViewVector;

void evaluateGerstnerWave(
    vec2 dir, float A, float S, float L, float time,
    vec2 xz, inout vec3 disp, inout vec3 tangent, inout vec3 binormal
) {
    float k = 2.0 * 3.14159265359 / L;
    float c = sqrt(9.8 / k);
    vec2 d = normalize(dir);
    float f = k * (dot(d, xz) - c * time);
    float cosF = cos(f);
    float sinF = sin(f);
    float q = S / (k * A * 2.0);

    disp.x += q * A * d.x * cosF;
    disp.z += q * A * d.y * cosF;
    disp.y += A * sinF;

    tangent += vec3(
        -d.x * d.x * (S * sinF),
        d.x * (S * cosF),
        -d.x * d.y * (S * sinF)
    );
    binormal += vec3(
        -d.x * d.y * (S * sinF),
        d.y * (S * cosF),
        -d.y * d.y * (S * sinF)
    );
}

void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vec2 xz = worldPosition.xz;

    vec3 displacement = vec3(0.0);
    vec3 tangent = vec3(1.0, 0.0, 0.0);
    vec3 binormal = vec3(0.0, 0.0, 1.0);

    // Layer 1: Low-frequency, high-amplitude oceanic swell
    evaluateGerstnerWave(vec2(1.0, 0.3), 0.65, 0.45, 18.0, uTime * 0.8, xz, displacement, tangent, binormal);

    // Layer 2: High-frequency surface chop / ripples
    evaluateGerstnerWave(vec2(-0.4, 0.8), 0.18, 0.25, 4.5, uTime * 1.4, xz, displacement, tangent, binormal);

    // Dynamic mouse wake with exponential distance falloff
    float mouseDist = length(xz - uMouseWave);
    float mouseDecay = exp(-mouseDist * 0.45) * uMouseStrength;
    float mouseRipple = sin(mouseDist * 3.5 - uTime * 6.0) * mouseDecay * 0.4;
    
    displacement.y += mouseRipple;
    
    // Approximate slope derivation for mouse disturbance
    vec2 mouseGrad = normalize(xz - uMouseWave + 1e-4) * (3.5 * cos(mouseDist * 3.5 - uTime * 6.0) * mouseDecay);
    tangent.y += mouseGrad.x;
    binormal.y += mouseGrad.y;

    // Displaced world coordinate
    worldPosition.xyz += displacement;

    // Derived surface normal transformed by normalMatrix
    vec3 calculatedNormal = normalize(cross(binormal, tangent));
    vNormal = normalize(normalMatrix * calculatedNormal);
    vWorldPosition = worldPosition.xyz;
    vViewVector = cameraPosition - worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const oceanFragmentShader = `
uniform vec3 uLightDirection;
uniform vec3 uLightColor;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec3 vViewVector;

const vec3 C_ABYSS   = vec3(0.01176, 0.02745, 0.07059); // #030712
const vec3 C_SURFACE = vec3(0.03922, 0.09804, 0.18431); // #0A192F
const vec3 C_CYAN    = vec3(0.39216, 1.00000, 0.85490); // #64FFDA

void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewVector);
    vec3 L = normalize(uLightDirection);
    vec3 H = normalize(L + V);

    float NdotV = max(dot(N, V), 0.0);
    float F0 = 0.02;
    float fresnel = F0 + (1.0 - F0) * pow(1.0 - NdotV, 4.0);

    vec3 waterColor = mix(C_ABYSS, C_SURFACE, smoothstep(0.0, 0.5, fresnel));
    waterColor = mix(waterColor, C_CYAN, smoothstep(0.5, 1.0, fresnel));

    float NdotH = max(dot(N, H), 0.0);
    float specPower = 128.0;
    float specularIntensity = pow(NdotH, specPower);
    vec3 specular = uLightColor * specularIntensity * 1.5;

    float crestGlow = smoothstep(0.2, 0.8, N.y) * 0.05;
    vec3 finalColor = waterColor + specular + (C_CYAN * crestGlow);

    gl_FragColor = vec4(finalColor, 0.96);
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
