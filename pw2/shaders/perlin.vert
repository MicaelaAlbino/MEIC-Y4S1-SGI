varying vec2 vUv;
varying vec3 vNormal;
varying float vNoise;
uniform float time;


void main() {
    vNormal = normalize(normalMatrix * normal);
    vUv = uv;
    vNoise = fract(sin(dot(position.xy, vec2(12.9898, 78.233))) * 43758.5453 + time*0.2);

    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    }