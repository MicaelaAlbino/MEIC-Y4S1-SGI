
export const LensDirtShader = {
    uniforms: {
        tDiffuse: { value: null },
        dirtTexture: { value: null },
        intensity: { value: 0.3 }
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
        uniform sampler2D dirtTexture;
        uniform float intensity;
        varying vec2 vUv;

        void main() {
            vec4 base = texture2D(tDiffuse, vUv);
            vec4 dirt = texture2D(dirtTexture, vUv);

            base.rgb += dirt.rgb * intensity * dirt.a; // transparency of the dirt texture at this pixel 1.0 -> full dirt applied, 0.0 -> no dirt applied  -> used to blend smoothly instead of hard edges
            gl_FragColor = base;
        }
    `
};
