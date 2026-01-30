import * as THREE from 'three';


class Bubble {
    constructor(origin, lifetime= 20) {
        this.origin = origin.clone();
        this.lifetime = lifetime;
        this.reset();
    }

    reset() {
        this.position = this.origin.clone();
        this.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.02,   // lateral
            Math.random() * 0.05 + 0.05,    // initial rise
            (Math.random() - 0.5) * 0.02
        );

        this.acceleration = new THREE.Vector3(0, 0.01, 0); // buoyancy
        this.life = 0;
        this.maxLife = Math.random() * 5 + this.lifetime; // seconds
        this.wobblePhase = Math.random() * Math.PI * 2;
    }

    update(dt) {
        this.velocity.addScaledVector(this.acceleration, dt);
        this.position.addScaledVector(this.velocity, dt);

        // lateral wobble
        this.wobblePhase += dt * 3;
        this.position.x += Math.sin(this.wobblePhase) * 0.005;
        this.position.z += Math.cos(this.wobblePhase) * 0.005;

        this.life += dt;

        return this.life < this.maxLife;
    }
}


class BubbleEmitterSystem extends THREE.Object3D {

    /**
     * 
     * @param {THREE.Vector3} sourcePosition 
     * @param {number} maxBubbles
     */
    constructor(sourcePosition, maxBubbles= 20){

        super();
        this.sourcePosition = sourcePosition;
        this.maxBubbles = maxBubbles;
        const geometry = new THREE.BufferGeometry();
        this.geometry = geometry;
        const positions = new Float32Array(maxBubbles * 3);
        this.positions = positions;
        const alphas = new Float32Array(maxBubbles);
        this.alphas = alphas;
        this.lodEnabled = false;
        this.lodDistance = 30;      // distance threshold
        this.highLODCount = maxBubbles;
        this.lowLODCount = 5;
        this.activeCount = this.highLODCount;
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute("alpha", new THREE.BufferAttribute(this.alphas, 1));

        const textureLoader = new THREE.TextureLoader();
        const bubbleTexture = textureLoader.load('textures/bubbleTex1.png');

        bubbleTexture.colorSpace = THREE.SRGBColorSpace;

        const material = new THREE.PointsMaterial({
            map: bubbleTexture,
            blending: THREE.NormalBlending,
            sizeAttenuation: true,
            color: '#6fc6f5',
            size: 0.3,
            transparent: true,
            opacity: 1,
            depthWrite: false
        });

        const particles = new THREE.Points(geometry, material);
        this.add( particles);

        const bubbles = [];
        this.bubbles = bubbles;
        const lifetime = 20;
        this.lifetime = lifetime;
        for (let i = 0; i < maxBubbles/5; i++) {
            this.bubbles.push(new Bubble(sourcePosition, lifetime));
        }

        this.spawnInterval = 5.0; // seconds
        this.spawnTimer = 0;

    }

    update(delta, camera) {
        const distance = camera.position.distanceTo(this.sourcePosition);

        let targetCount;

        if (distance > this.lodDistance) {
            targetCount = this.lowLODCount;
            this.lodEnabled = true;
            this.lodState = "ON";
        } else {
            targetCount = this.highLODCount;
            this.lodEnabled = false;
            this.lodState = "OFF";
        }
        if (this.bubbles.length < targetCount) {
            this.spawnTimer += delta;
            if (this.spawnTimer >= this.spawnInterval) {
                this.spawnTimer -= this.spawnInterval;
                this.bubbles.push(new Bubble(this.sourcePosition, this.lifetime));
            }
        }

        // only bubbles that exist are updated, and only targetCount amount of bubbles
        if(!this.lodEnabled){
            const count = Math.min(targetCount, this.bubbles.length);
            for (let i = 0; i < count; i++) {
                const b = this.bubbles[i];
                if (!b.update(delta)) {
                    b.reset();
                }
                this.positions[i * 3]     = b.position.x;
                this.positions[i * 3 + 1] = b.position.y;
                this.positions[i * 3 + 2] = b.position.z;

                this.alphas[i] = 1.0 - b.life / b.maxLife;
            }
        }
        else{

            const count = Math.min(targetCount, this.bubbles.length);
            for (let i = 0; i < count; i++) {
                const b = this.bubbles[i];
                if (!b.update(delta)) {
                    b.reset();
                }

                this.positions[i * 3]     = b.position.x;
                this.positions[i * 3 + 1] = b.position.y;
                this.positions[i * 3 + 2] = b.position.z;

                this.alphas[i] = 1.0 - b.life / b.maxLife;
            }
            for (let i = count; i < this.bubbles.length; i++) { // lod behaviour, the "excess" bubbles are not updaetd
                this.positions[i * 3]     = this.sourcePosition.x;
                this.positions[i * 3 + 1] = this.sourcePosition.y - 6;
                this.positions[i * 3 + 2] = this.sourcePosition.z;
                this.alphas[i] = 0.0
            }
        }
        

        this.geometry.attributes.position.needsUpdate = true;
        this.geometry.attributes.alpha.needsUpdate = true;
        
    }

}

export { BubbleEmitterSystem }
