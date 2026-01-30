varying vec3 vNormal;

void main() {
    float edge = 1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0));

    vec3 color = vec3(0.2, 0.6, 1.0);
    gl_FragColor = vec4(color, edge);
}