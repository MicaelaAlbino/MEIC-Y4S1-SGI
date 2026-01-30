import * as THREE from 'three';
import { MyApp } from './MyApp.js';

class MyBubble extends THREE.Object3D {
    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} radius 
     * @param {number} widthSegm 
     * @param {number} heightSegm 
     */
    constructor(app, radius) {
        super();
        this.app = app;

        const geometry = new THREE.SphereGeometry(radius, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: 0x99ccff,
            transparent: true,
            opacity: 0.3,
            shininess: 200,
            specular: 0xffffff,
        });
        const mesh = new THREE.Mesh(geometry, material);
        this.add(mesh);
    }
}

MyBubble.prototype.isGroup = true;

export { MyBubble };
