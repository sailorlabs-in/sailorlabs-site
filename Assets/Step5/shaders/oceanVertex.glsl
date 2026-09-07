// SailorLabs Ocean Vertex Shader
// Real-time GPU Gerstner wave displacement with analytical tangent/binormal normals
// and exponential interactive mouse wake falloff.

uniform float uTime;
uniform vec2 uMouseWave; // World XZ coordinates of mouse interaction
uniform float uMouseStrength;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec3 vViewVector;

// Gerstner Wave equation: computes displacement and accumulates tangent vectors
// D: normalized 2D direction, A: amplitude, S: steepness (0 to 1), L: wavelength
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
    float q = S / (k * A * 2.0); // Clamped steepness to prevent looping crests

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
