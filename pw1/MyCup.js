import * as THREE from 'three';
import { MyApp } from './MyApp.js';

/**
 * This class contains a cup representation
 */
class MyCup extends THREE.Object3D {

    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} size the size of each axis
     * @param {number} baseRadius the base radius of each axis
     */
    constructor(app, size, baseRadius) {
        super();
        this.app = app;
        this.type = 'Group';
        this.size = size || 2;
        this.baseRadius = baseRadius || 0.05;
        this.topRadius = this.baseRadius/5*6
        this.baseSize = this.size / 10

        // a cylinder geometry for the arm
        const cup = new THREE.CylinderGeometry( this.topRadius, this.baseRadius, this.size, 20, 32, true);
        const cupMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            reflectivity: 0.9,
            refractionRatio: 0.98,
            shininess: 150,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide,
            specular: 0xaaaaaa
            });
        const cupMesh = new THREE.Mesh(cup, cupMaterial );
        cupMesh.position.set(0,this.size / 2 + this.baseSize+0.001,0);
        this.add( cupMesh );

        // a cylinder geometry for the base
        const base = new THREE.CylinderGeometry( this.baseRadius, this.baseRadius, this.baseSize, 20, 32);
        const baseMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            reflectivity: 0.9,
            refractionRatio: 0.98,
            shininess: 150,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide,
            specular: 0xaaaaaa
            });
        const baseMesh = new THREE.Mesh(base, baseMaterial );
        baseMesh.position.set(0,this.baseSize/2 + 0.001,0);
        this.add( baseMesh );

    }
}

MyCup.prototype.isGroup = true;

export { MyCup };