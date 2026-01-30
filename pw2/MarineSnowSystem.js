import * as THREE from 'three';

class MarineSnowSystem extends THREE.Object3D{

    constructor(){
        super();
        this.particleCount = 1000;
        this.geometry = new THREE.BufferGeometry();

        const positions = new Float32Array(this.particleCount * 3); // x, y, z
        const speeds = new Float32Array(this.particleCount);        // store fall speed per particle

        const spread = 80; // size of the region
        this.spread = spread;
        for (let i = 0; i < this.particleCount; i++) {
            positions[i * 3 + 0] = (Math.random() - 0.5) * spread; // x
            positions[i * 3 + 1] = Math.random() * 20 + 5;         // y start above camera
            positions[i * 3 + 2] = (Math.random() - 0.5) * spread; // z
            speeds[i] = Math.random() * 0.02 + 0.01;               // fall speed
        }


        this.geometry.setAttribute('position', new THREE.BufferAttribute( positions, 3));
        this.geometry.setAttribute('speed', new THREE.BufferAttribute( speeds, 1));

        const material = new THREE.PointsMaterial({
            color: '#FBFBFB',
            size: 0.2,
            opacity: 0.8,
            sizeAttenuation: true
        });

        const particles = new THREE.Points(this.geometry, material);
        this.add( particles);

    }

    update(time){
        const positions = this.geometry.attributes.position.array;
        const speeds = this.geometry.attributes.speed.array;

        for (let i = 0; i < this.particleCount; i++) {
            // fall down
            positions[i * 3 + 1] -= speeds[i];

            // gentle horizontal meandering
            positions[i * 3 + 0] += Math.sin(time * 0.5 + i) * 0.001;
            positions[i * 3 + 2] += Math.cos(time * 0.5 + i) * 0.001;

            // recycle if below seabed
            if (positions[i * 3 + 1] < -0.8) {
                positions[i * 3 + 1] = 20 + Math.random() * 5;  // reset high
            }
        }

        this.geometry.attributes.position.needsUpdate = true;

    }
}

export {MarineSnowSystem}