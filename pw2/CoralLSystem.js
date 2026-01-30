import * as THREE from 'three';
import { MyApp } from './MyApp.js';

class CoralLSystem extends THREE.Object3D {

    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} complexity the number of iterations
     * @param {number} branchLenght the base of branches
     * @param {number} shrinkL the shrink percentage of base branch lenght
     * @param {number} shrinkW the shrink percentage of base branch radius
     * @param {number} topRadius the radius of Top Branch Segments
     * @param {number} bottomRadius the radius of Bottom Branch Segments
     */
    constructor(app ,complexity, branchLenght, shrinkL, shrinkW, topRadius, bottomRadius) {
        super();
        this.app = app;
        this.complexity = complexity;
        // Build the coral
        this.vertexShader = `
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
        `;

        this.fragmentShader = `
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
        `;
        
        this.branchLenght = branchLenght;
        this.shrinkL = shrinkL;
        this.shrinkW = shrinkW;
        this.topRadius = topRadius;
        this.bottomRadius = bottomRadius;

        this.coralKeyframes = [
            { time: 0, z: 0.0, x: 0.0 },
            { time: 1000, z: 0.05, x: 0.02 },
            { time: 2000, z: -0.05, x: -0.01 },
            { time: 3000, z: 0.03, x: 0.0 },
            { time: 4000, z: 0.0, x: 0.0 }
        ];

        this.coralColor  =  "#8b1010";

        const loader = new THREE.TextureLoader();

        const coral_texture  = loader.load("textures/coral_texture_red.jpg");
        const bump_map  = loader.load("textures/coral_bump_red.jpg");

        coral_texture.colorSpace = THREE.SRGBColorSpace; // texture is an albedo texture
        
        this.branchCoralTex = coral_texture;
        this.branchBumpTexture  = bump_map;


        const coralGroup = this.createObject(this.complexity, this.branchLenght, this.shrinkL, this.shrinkW, this.topRadius, this.bottomRadius);
        

        // Create LOD object
        this.lod = new THREE.LOD();

        // High detail - full coral (close distance)
        const highDetail = coralGroup

        this.lod.addLevel(highDetail, 20);

        // Low detail - simple cylinder (far distance)
        const lowDetail = this.createSimpleCylinder();
        
        lowDetail.traverse((obj) => {
            if (obj.isMesh) {
                obj.receiveShadow = true;
            }
            });


        this.lod.addLevel(lowDetail, 40);
        this.userData.isCoralSystem = true;
        // Add the LOD to this Object3D
        this.add(this.lod);


    }

    /**
     * Creates a simple cylinder for distant view
     */
    createSimpleCylinder() {
        const group = new THREE.Group();

        // Calculate approximate height based on complexity and branch length
        const height = this.branchLenght * (1 + this.complexity * 0.5);

        // Create a simple cylinder using the same radius as the branches
        const stemGeo = new THREE.CylinderGeometry(
            this.topRadius,
            this.bottomRadius,
            height,
            8
        );
        const branchesGeo = new THREE.CylinderGeometry(
            this.bottomRadius * 3,
            this.topRadius,
            height,
            8
        );

        // Use the same color as the detailed coral
        const cylinderMat = new THREE.MeshStandardMaterial({
            color: this.coralColor,
            roughness: 0.8,
        });

        const stemMesh = new THREE.Mesh(stemGeo, cylinderMat);
        // Match the position with the detailed coral
        stemMesh.position.y = height / 2;

        const branchesMesh = new THREE.Mesh(branchesGeo, cylinderMat);
        // Match the position with the detailed coral
        branchesMesh.position.y = height;

        group.add(stemMesh);
        group.add(branchesMesh);
        group.scale. setScalar(0.4);
        

        return group;
    }


    chooseNextRule(options) {
        //Sum the weights (probabilities) of all options.
        const total = options.reduce((sum, o) => sum + o.prob, 0);

        //Number between 0 and `total`
        let randomValue = Math.random() * total;

        //The first option that makes `r <= 0` is the winner.
        for (const opt of options) {
            randomValue -= opt.prob;
            if (randomValue <= 0)
                return opt.rule;
        }

        //default: return the last option.
        return options[options.length - 1].rule;
    }


    createObject(complexity, bLenght, shrinkL, shrinkW, topR, bottomR) {
        const iterations = complexity;
        const baseAngle = 30 * THREE.MathUtils.DEG2RAD;
        // Stochastic rules (each expansion chosen randomly)
        const rules = {
            'X': [
                { prob: 0.5, rule: 'F[+X][-X][&X][^X]' }, // branch with 4 sides
                { prob: 0.25, rule: 'F[&X][X][^X]' }, // branch with 3 sides
                { prob: 0.25, rule: 'F[+X][X][-X]' },     
        
            ],
            'F': [
                { prob: 0.5, rule: 'F[+F][-F]' },  // branch with 2 sides
                { prob: 0.5, rule: 'F[&F][^F]' },
            ]
        };
        const axiom = 'X';

        let currentString = axiom;
        for (let i = 0; i < iterations; i++) {
            let nextString = '';
            for (const char of currentString) {
                if(rules[char]){
                    nextString += this.chooseNextRule(rules[char]);
                } 
                else {
                    nextString += char;
                }
                
            }
            currentString = nextString;
        }

        const stack = [];
        let turtle = {
            position: new THREE.Vector3(0, 0, 0),
            quaternion: new THREE.Quaternion(),
        };
        let branchLength = bLenght; // Reduced initial length
        let branchWidth = bLenght;
        const lengthFactor = shrinkL; // shrinking in lenght as coral grows
        const widthFactor = shrinkW; // shrinking in width as coral grows
        const branchMatrices = [];
        const tipMatrices = [];

        const axisX = new THREE.Vector3(1, 0, 0);
        const axisY = new THREE.Vector3(0, 1, 0);
        const axisZ = new THREE.Vector3(0, 0, 1);
        const q = new THREE.Quaternion();

        for (const char of currentString) {
            switch (char) {
                case 'F': {
                    const startPosition = turtle.position.clone();
                    const forward = new THREE.Vector3(0, 1, 0).applyQuaternion(turtle.quaternion).multiplyScalar(branchLength);
                    turtle.position.add(forward);
                    
                    const instanceMatrix = new THREE.Matrix4();
                    const orientation = new THREE.Quaternion().setFromUnitVectors(axisY, forward.clone().normalize());
                    const scale = new THREE.Vector3(branchWidth, branchLength, branchWidth);
                    instanceMatrix.compose(startPosition, orientation, scale);
                    branchMatrices.push(instanceMatrix);
                    break;
                }
                 case 'X': {
                    if( Math.random() < 0.05){
                        const tipMatrix = new THREE.Matrix4();
                        tipMatrix.compose(turtle.position, new THREE.Quaternion(), new THREE.Vector3(0.4, 0.4, 0.4));
                        tipMatrices.push(tipMatrix);
                    }

                    break;
                }
                case '+':
                    turtle.quaternion.multiply(q.setFromAxisAngle(axisZ, baseAngle + (Math.random() ) * 0.5 *baseAngle));
                    break;
                case '-':
                    turtle.quaternion.multiply(q.setFromAxisAngle(axisZ, -baseAngle + (Math.random() ) *0.5  *baseAngle));
                    break;
                case '&':
                    turtle.quaternion.multiply(q.setFromAxisAngle(axisX, baseAngle + (Math.random() ) *0.5  *baseAngle));
                    break;
                case '^':
                    turtle.quaternion.multiply(q.setFromAxisAngle(axisX, -baseAngle + (Math.random() ) *0.5  *baseAngle));
                    break;
                case '[':
                    stack.push({
                        position: turtle.position.clone(),
                        quaternion: turtle.quaternion.clone(),
                        length: branchLength,
                        width: branchWidth
                    });
                    branchLength *= lengthFactor;
                    branchWidth *= widthFactor;
                    break;
                case ']': {
                    const state = stack.pop();
                    turtle.position = state.position;
                    turtle.quaternion = state.quaternion;
                    branchLength = state.length;
                    branchWidth = state.width;
                    break;
                }
            }
        }

        const group = new THREE.Group();

        const branchGeo = new THREE.CylinderGeometry(topR, bottomR, 1, 8);
        branchGeo.translate(0, 0.5, 0);
        const branchMat = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                map: { value: this.branchCoralTex },
                bumpMap: { value: this.branchBumpTexture },
                bumpScale: { value: 0.7 },
                lightDirection: { value: new THREE.Vector3(0.5, 1, 0.3).normalize() },
            },
            vertexShader: this.vertexShader,
            fragmentShader: this.fragmentShader
        });
        this.coralBranchMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                map: { value: this.branchCoralTex },
                bumpMap: { value: this.branchBumpTexture },
                bumpScale: { value: 0.7 },
                lightDirection: { value: new THREE.Vector3(0.5, 1, 0.3).normalize() },
                highlight: { value: 0.0 }
            },
            vertexShader: this.vertexShader,
            fragmentShader: this.fragmentShader
        });
        const branchMesh = new THREE.InstancedMesh(branchGeo, this.coralBranchMaterial, branchMatrices.length);
        branchMesh.name = "branches";
        for (let i = 0; i < branchMatrices.length; i++) {
            branchMesh.setMatrixAt(i, branchMatrices[i]);
            branchMesh.castShadow = true;
            branchMesh.receiveShadow = true;
        }
        group.add(branchMesh);
        
        if (tipMatrices.length > 0) {
            const tipGeo = new  THREE.IcosahedronGeometry(topR*(1/complexity) * 1.5, 0);
            const tipMat = new THREE.MeshStandardMaterial({ color: "#ff99aa",  roughness: 0.8 });
            const tipMesh = new THREE.InstancedMesh(tipGeo, tipMat, tipMatrices.length);
            for (let i = 0; i < tipMatrices.length; i++) {
                tipMesh.setMatrixAt(i, tipMatrices[i]);
            }
            group.add(tipMesh);
        }

        return group;
    }

    
}

export { CoralLSystem };
