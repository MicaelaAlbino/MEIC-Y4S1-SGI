import * as THREE from "three";

class SandParticle extends THREE.Object3D {
    constructor(position) {
        super();

        const geo = new THREE.SphereGeometry(0.075, 4, 4);
        this.material = new THREE.MeshPhongMaterial({
            color: 0xd2b48c,
            transparent: true,
            opacity: 1
        });

        const mesh = new THREE.Mesh(geo, this.material);
        this.add(mesh);

        this.position.copy(position);

        // Random directions
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.random() * Math.PI / 2;

        const speed = 0.04 + Math.random() * 0.04;

        this.velocity = new THREE.Vector3(
            Math.cos(theta) * Math.sin(phi),
            Math.cos(phi),
            Math.sin(theta) * Math.sin(phi)
        ).multiplyScalar(speed);
        // reduced gravity so particles fall slower realism
        this.gravity = -0.0015;
        this.life = 0;
        // after 2 + random seconds, remove particle
        this.maxLife = 2 + Math.random();
    }

    update(delta) {
        this.velocity.y += this.gravity;
        this.position.add(this.velocity);

        // noise
        this.position.x += (Math.random() - 0.5) * 0.002;
        this.position.z += (Math.random() - 0.5) * 0.002;

        this.life += delta;

        if (this.life > this.maxLife - 0.5) {
            this.material.opacity -= delta * 2;
        }

        return this.life < this.maxLife && this.material.opacity > 0;
    }
}

export { SandParticle };
