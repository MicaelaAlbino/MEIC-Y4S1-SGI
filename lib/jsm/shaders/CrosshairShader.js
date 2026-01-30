export const CrosshairShader = {
    uniforms: {
        tDiffuse: { value: null },
        crosshair: { value: null }
    },

    vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,

    fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform sampler2D crosshair;
        varying vec2 vUv;

        void main() {
            vec4 color = texture2D(tDiffuse, vUv);
            vec4 cross = texture2D(crosshair, vUv);

            gl_FragColor = mix(color, cross, cross.a);
        }
    `
};
