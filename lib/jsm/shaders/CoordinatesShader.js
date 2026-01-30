import * as THREE from 'three';

const textUniforms = {};
for (let i = 0; i < 32; i++) {
    textUniforms[`text${i}`] = { value: -1.0 };
}

export const CoordinatesShader = {
    uniforms: {
        tDiffuse: { value: null },
        digitsTex: { value: null },
        coords: { value: new THREE.Vector3() },
        digitCount: { value: 15.0 },
        charCount: { value: 12.0 },
        textLength: { value: 0.0 },
        ...textUniforms
    },

    vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
        }
    `,

    fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform sampler2D digitsTex;

        uniform float textLength;
        uniform float text0;
        uniform float text1;
        uniform float text2;
        uniform float text3;
        uniform float text4;
        uniform float text5;
        uniform float text6;
        uniform float text7;
        uniform float text8;
        uniform float text9;
        uniform float text10;
        uniform float text11;
        uniform float text12;
        uniform float text13;
        uniform float text14;
        uniform float text15;
        uniform float text16;
        uniform float text17;
        uniform float text18;
        uniform float text19;
        uniform float text20;
        uniform float text21;
        uniform float text22;
        uniform float text23;
        uniform float text24;
        uniform float text25;
        uniform float text26;
        uniform float text27;
        uniform float text28;
        uniform float text29;
        uniform float text30;
        uniform float text31;

        uniform float digitCount;

        varying vec2 vUv;

        float getChar(int i) {
            if (i == 0) return text0;
            else if (i == 1) return text1;
            else if (i == 2) return text2;
            else if (i == 3) return text3;
            else if (i == 4) return text4;
            else if (i == 5) return text5;
            else if (i == 6) return text6;
            else if (i == 7) return text7;
            else if (i == 8) return text8;
            else if (i == 9) return text9;
            else if (i == 10) return text10;
            else if (i == 11) return text11;
            else if (i == 12) return text12;
            else if (i == 13) return text13;
            else if (i == 14) return text14;
            else if (i == 15) return text15;
            else if (i == 16) return text16;
            else if (i == 17) return text17;
            else if (i == 18) return text18;
            else if (i == 19) return text19;
            else if (i == 20) return text20;
            else if (i == 21) return text21;
            else if (i == 22) return text22;
            else if (i == 23) return text23;
            else if (i == 24) return text24;
            else if (i == 25) return text25;
            else if (i == 26) return text26;
            else if (i == 27) return text27;
            else if (i == 28) return text28;
            else if (i == 29) return text29;
            else if (i == 30) return text30;
            else return text31;
        }

        void main() {
            vec4 base = texture2D(tDiffuse, vUv);

            float hudHeight = 0.04;  // text Height
            float hudBottom = 0.88;  // Position of Text
            float hudLeft   = 0.01;  // Left Margin
            float hudRight  = 0.20;  // Width of Coords

            if (vUv.y >= hudBottom && vUv.y <  hudBottom + hudHeight && vUv.x >= hudLeft && vUv.x <  hudRight) {

                float charWidth = (hudRight - hudLeft) / textLength;
                float charX = vUv.x - hudLeft;
                int charId = int(floor(charX / charWidth));

                if (charId < int(textLength)) {
                    int idx = int(getChar(charId));

                    if (idx >= 0) {
                        float w = 1.0 / digitCount;

                        vec2 duv = vec2(
                            fract(charX / charWidth) * w + float(idx) * w,
                            (vUv.y - hudBottom) / hudHeight
                        );

                        vec4 d = texture2D(digitsTex, duv);

                        if (d.a > 0.1) {
                            gl_FragColor = vec4(1.0) * d;
                            return;
                        }
                    }
                }
            }

            gl_FragColor = base;
        }
    `
};
