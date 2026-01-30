import * as THREE from 'three';
import { MyApp } from './MyApp.js';


class MyBench extends THREE.Object3D {

    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} height 
     * @param {number} seatRadius the base radius of each axis
     */
    constructor(app, height, seatRadius){
        super();
        this.app = app;
        this.type = 'Group';
        this.baseHeight = height * 0.05;
        this.seatRadius = seatRadius;
        this.legRad = this.seatRadius * 0.1;

        const woodTexture = new THREE.TextureLoader().load('textures/wood.jpg');
        this.woodMaterial = new THREE.MeshPhongMaterial({
            map: woodTexture,
            color: "#7e5c2fff",
            specular: "#ffffffff",
            shininess: 10,
        })

        // a cylinder geometry for the arm
        const cylinder = new THREE.CylinderGeometry( this.seatRadius, this.seatRadius, this.baseHeight, 30);
        const cylinderMesh = new THREE.Mesh(cylinder, this.woodMaterial );
        cylinderMesh.position.set(0,height,0);
        this.add( cylinderMesh );  
        
        
        // bench lengs 
        const legGeo = new THREE.CylinderGeometry(
            this.legRad,
            this.legRad,
            height,
            20,
        );

        const x = this.seatRadius * 0.6;
        const z = this.seatRadius * 0.6;
        const y = height / 2;

        const positions = [
            [x, y, -z],
            [-x, y, -z],
            [x, y, z],
            [-x, y, z],
        ];

        for (let p of positions) {
            const leg = new THREE.Mesh(legGeo, this.woodMaterial);
            leg.position.set(p[0], p[1], p[2]);
            this.add(leg);
        }
    }

}

MyBench.prototype.isGroup = true;

export { MyBench };