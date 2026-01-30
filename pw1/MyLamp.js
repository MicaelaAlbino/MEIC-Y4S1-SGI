import * as THREE from 'three';
import { MyApp } from './MyApp.js';

/**
 * This class contains a lamp representation
 */
class MyLamp extends THREE.Object3D {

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
        this.sphereRadius = this.baseRadius / 4
        this.cylinderRadius = this.baseRadius / 12
        this.cylinderSize = this.size *2;
        this.baseSize = this.size / 10

        const woodTexture = new THREE.TextureLoader().load("textures/wood.jpg");
        woodTexture.wrapS = THREE.ClampToEdgeWrapping;
        woodTexture.wrapT = THREE.ClampToEdgeWrapping;
        woodTexture.repeat.set(1,1);

        const linenTexture = new THREE.TextureLoader().load("textures/linen.jpg");
        linenTexture.wrapS = THREE.ClampToEdgeWrapping;
        linenTexture.wrapT = THREE.ClampToEdgeWrapping;
        linenTexture.repeat.set(1,1);

        const marbleTexture = new THREE.TextureLoader().load("textures/marble.jpg");
        marbleTexture.wrapS = THREE.ClampToEdgeWrapping;
        marbleTexture.wrapT = THREE.ClampToEdgeWrapping;
        marbleTexture.repeat.set(1,1);

        // a cone geometry for the abajur
        const cone = new THREE.ConeGeometry( this.baseRadius, this.size, 32);
        const coneMaterial = new THREE.MeshPhongMaterial( {color: "#b5a46b", side: THREE.DoubleSide, emissive: "#e5a50a", map: linenTexture} );
        const coneMesh = new THREE.Mesh(cone, coneMaterial );
        coneMesh.position.set(0,this.size*2,0);
        this.add( coneMesh );

        // a sphere geometry for the lamp
        const lamp = new THREE.SphereGeometry( this.sphereRadius, 10,10 );
        const lampMaterial = new THREE.MeshPhongMaterial( {color:"#b9a04d", map: marbleTexture} );
        const lampMesh = new THREE.Mesh(lamp, lampMaterial );
        lampMesh.position.set(0,this.size,0);
        this.add( lampMesh );

        // a cylinder geometry for the arm
        const cylinder = new THREE.CylinderGeometry( this.cylinderRadius, this.cylinderRadius, this.cylinderSize);
        const cylinderMaterial = new THREE.MeshPhongMaterial( {color:"#603b2a", map: woodTexture} );
        const cylinderMesh = new THREE.Mesh(cylinder, cylinderMaterial );
        cylinderMesh.position.set(0,this.cylinderSize / 2,0);
        this.add( cylinderMesh );

        // a cylinder geometry for the base
        const base = new THREE.CylinderGeometry( this.baseRadius, this.baseRadius, this.baseSize);
        const baseMaterial = new THREE.MeshPhongMaterial( {color:"#603b2a", map: woodTexture} );
        const baseMesh = new THREE.Mesh(base, baseMaterial );
        baseMesh.position.set(0,this.baseSize/2,0);
        this.add( baseMesh );

    }
}

MyLamp.prototype.isGroup = true;

export { MyLamp };