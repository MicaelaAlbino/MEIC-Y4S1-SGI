import * as THREE from 'three';
import { MyApp } from './MyApp.js';

/**
 * This class contains a cup representation
 */
class MyPainting extends THREE.Object3D {

    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} height height of the painting
     * @param {number} width width of the painting
     * @param {number} thickness thickness of the frame painting
     * @param {string} image picture in the painting
     */
    constructor(app, height, width, thickness, image) {
        super();
        this.app = app;
        this.type = 'Group';
        this.height = height;
        this.width = width;
        this.thickness = thickness;
        this.partial = this.thickness;
        
        // load texture wid picture
        const texture = new THREE.TextureLoader().load(image);
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.repeat.set(1,1);

        const boxTexture = new THREE.TextureLoader().load("textures/wood.jpg");
        boxTexture.wrapS = THREE.ClampToEdgeWrapping;
        boxTexture.wrapT = THREE.ClampToEdgeWrapping;
        boxTexture.repeat.set(1,1);
        
        this.planeMaterial = new THREE.MeshPhongMaterial({
                    map: texture,
                    color: "#ffffff",
                    specular: "#ffffff",
                    emissive: "#000000",
                    shininess: 10,
                });

        let boxMaterial = new THREE.MeshPhongMaterial({
            map: boxTexture,
            color: "#6f3b0a",
            specular: "#000000",
            emissive: "#000000",
            shininess: 90,
        });

        // Create a Cube Mesh with basic material
        const frameBot = new THREE.BoxGeometry(this.width,this.partial,this.thickness);
        this.frameBotMesh = new THREE.Mesh(frameBot, boxMaterial);
        this.frameBotMesh.position.set(0,this.partial/2,0);
        this.frameUpMesh = new THREE.Mesh(frameBot, boxMaterial);
        this.frameUpMesh.position.set(0,this.partial/2+this.height,0);
        this.add( this.frameBotMesh );
        this.add( this.frameUpMesh );

        const frameSide = new THREE.BoxGeometry(this.partial,this.height-this.partial,this.thickness);
        this.frameSideMesh = new THREE.Mesh(frameSide, boxMaterial);
        this.frameSideMesh.position.set(-this.width/2+this.partial/2,this.height/2+this.partial/2,0);
        this.frameRightMesh = new THREE.Mesh(frameSide, boxMaterial);
        this.frameRightMesh.position.set(this.width/2-this.partial/2,this.height/2+this.partial/2,0);
        this.add(this.frameSideMesh);
        this.add(this.frameRightMesh)

        let plane = new THREE.PlaneGeometry(this.width-this.partial/2, this.height-this.partial/2);
        this.planeMesh = new THREE.Mesh(plane, this.planeMaterial);
        this.planeMesh.position.set(0,this.height/2+this.partial/2,0);
        this.add(this.planeMesh);
    }
}

MyPainting.prototype.isGroup = true;

export { MyPainting };