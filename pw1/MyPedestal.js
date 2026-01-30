import * as THREE from 'three';
import { MyApp } from './MyApp.js';

/**
 * This class contains a lamp representation
 */
class MyPedestal extends THREE.Object3D {

    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} height the size of each axis
     * @param {number} baseRadius the base radius of each axis
     */
    constructor(app, height, baseRadius) {
        super();
        this.app = app;
        this.type = 'Group';
        this.baseHeight = height / 25
        this.bodyRadius = baseRadius / 6 * 5

        const marbleTexture = new THREE.TextureLoader().load('textures/marble.jpg');
        this.marbleMaterial = new THREE.MeshPhongMaterial({
            map: marbleTexture,
            color: "#7e5c2fff",
            specular: "#ffffffff",
            shininess: 10,
        })

        // a cylinder geometry for the arm
        const cylinder = new THREE.CylinderGeometry( this.bodyRadius, this.bodyRadius, height, 12);
        const cylinderMesh = new THREE.Mesh(cylinder, this.marbleMaterial );
        cylinderMesh.position.set(0,this.baseHeight + height/2,0);
        this.add( cylinderMesh );

        // a cylinder geometry for the base
        const base = new THREE.CylinderGeometry(baseRadius, baseRadius, this.baseHeight);
        const baseMesh = new THREE.Mesh(base, this.marbleMaterial );
        const topBaseMesh = new THREE.Mesh(base, this.marbleMaterial );
        baseMesh.position.set(0,this.baseHeight/2,0);
        this.add( baseMesh );
        topBaseMesh.position.set(0,this.baseHeight*3/2 + height,0);
        this.add( topBaseMesh );

    }
}

MyPedestal.prototype.isGroup = true;

export { MyPedestal };