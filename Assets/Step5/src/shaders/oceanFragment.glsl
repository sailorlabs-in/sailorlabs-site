// SailorLabs Ocean Fragment Shader
// Schlick-approximated Fresnel transition across #030712 (abyss), #0A192F (surface),
// and #64FFDA (bioluminescent cyan) with Blinn-Phong directional moonlight highlights.

uniform vec3 uLightDirection; // Direction toward moonlight (normalized)
uniform vec3 uLightColor;

varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec3 vViewVector;

// Palette definitions
const vec3 C_ABYSS   = vec3(0.01176, 0.02745, 0.07059); // #030712 (Abyss)
const vec3 C_SURFACE = vec3(0.03922, 0.09804, 0.18431); // #0A192F (Surface)
const vec3 C_CYAN    = vec3(0.39216, 1.00000, 0.85490); // #64FFDA (Bioluminescent Cyan)

void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewVector);
    vec3 L = normalize(uLightDirection);
    vec3 H = normalize(L + V);

    // Schlick's approximation for Fresnel reflectance
    float NdotV = max(dot(N, V), 0.0);
    float F0 = 0.02; // Water baseline reflectance at normal incidence
    float fresnel = F0 + (1.0 - F0) * pow(1.0 - NdotV, 4.0);

    // Three-stop gradient blend
    vec3 waterColor = mix(C_ABYSS, C_SURFACE, smoothstep(0.0, 0.5, fresnel));
    waterColor = mix(waterColor, C_CYAN, smoothstep(0.5, 1.0, fresnel));

    // Specular Blinn-Phong highlight (Moonlight)
    float NdotH = max(dot(N, H), 0.0);
    float specPower = 128.0;
    float specularIntensity = pow(NdotH, specPower);
    vec3 specular = uLightColor * specularIntensity * 1.5;

    // Ambient ocean glow on wave crests
    float crestGlow = smoothstep(0.2, 0.8, N.y) * 0.05;
    vec3 finalColor = waterColor + specular + (C_CYAN * crestGlow);

    gl_FragColor = vec4(finalColor, 0.96);
}
