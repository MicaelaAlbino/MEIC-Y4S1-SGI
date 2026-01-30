export const CircularClipShader = {
    uniforms: {
        tDiffuse: { value: null },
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
        varying vec2 vUv;

        void main() {

            // Sample the rendered scene
            vec4 color = texture2D(tDiffuse, vUv);

            // Screen center in UV space
            vec2 center = vec2(0.5, 0.5);

            // Distance from center
            float dist = distance(vUv, center);

            // Periscope parameters
            float radius = 0.45;          // size of the visible circle

            // Outside the circular viewport it's black
            if (dist > radius) {
                gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
                return;
            }

            // Inside the circle it shows the  scene
            gl_FragColor = color;
        }

    `
};
