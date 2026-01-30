precision mediump float;

uniform sampler2D map;
uniform vec3 lightDirection;
uniform float highlight;

varying vec2 vUv;
varying vec3 vNormal;
varying float vNoise;

void main() {
    vec3 texColor = texture2D(map, vUv).rgb;
    float n = vNoise * 0.6 + 0.9;
    vec3 color = texColor * (0.9 + 0.6 * n);
    color *= max(dot(vNormal, lightDirection) * 0.7 + 0.3, 0.3);

    // aply the highlight
    color = mix(color, vec3(0.0, 1.0, 0.0), highlight);

    gl_FragColor = vec4(color, 1.0);
}