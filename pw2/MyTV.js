import * as THREE from 'three';
import { MyApp } from './MyApp.js';
import { MeshBVH, MeshBVHHelper } from '../lib/jsm/math/three-mesh-bvh.js';

class MyTV extends THREE.Object3D {
    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} width
     * @param {number} length
     * @param {number} heigh
     * 
     */
    constructor(app, width, length, heigh) {
        super();
        this.app = app;

        const video = document.createElement('video');

        video.src = 'textures/static.mp4';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;
        video.play();

        const videoTexture = new THREE.VideoTexture(video);
        videoTexture.colorSpace = THREE.SRGBColorSpace;

        const textureLoader = new THREE.TextureLoader();
        
        const bumpMap = textureLoader.load('textures/plastic-bump.jpg');
        bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
        bumpMap.repeat.set(1, 1);

        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: '#363636',
            bumpMap: bumpMap,
            bumpScale: 10,
            shininess: 60
        });

        const screenMaterial = new THREE.MeshPhongMaterial({
            map: videoTexture,
            emissiveMap: videoTexture,

        });

        const detailMaterial = new THREE.MeshPhongMaterial({
            color: '#000000',
            bumpMap: bumpMap,
            bumpScale: 1,
            shininess: 80
        });

        const bodyGeometry = new THREE.BoxGeometry(width, heigh, length);
        const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
        bodyMesh.geometry.computeBoundsTree();
        this.add(bodyMesh);

        bodyMesh.receiveShadow = true;
        bodyMesh.castShadow = true;

        const bvhHelper = new MeshBVHHelper( bodyMesh, 10 );
        this.bvhHelper = bvhHelper;

        const screenGeometry = new THREE.BoxGeometry(
            width * 0.75,
            heigh * 0.65,
            length * 0.05
        );

        const screenMesh = new THREE.Mesh(screenGeometry, screenMaterial);
        screenMesh.position.z = length / 2 + 0.01;
        screenMesh.geometry.computeBoundsTree();
        this.add(screenMesh);

        const buttonGeometry = new THREE.CylinderGeometry(
            width * 0.03,
            width * 0.03,
            length * 0.05,
            16
        );

        for (let i = 0; i < 3; i++) {
            const button = new THREE.Mesh(buttonGeometry, detailMaterial);
            button.rotation.x = Math.PI / 2;
            button.position.set(
                width / 2 - width * 0.08,
                heigh * 0.2 - i * heigh * 0.2,
                length / 2 + 0.01
            );
            button.geometry.computeBoundsTree();
            this.add(button);
        }

        const platformGeometry = new THREE.BoxGeometry(
            width * 0.25,
            heigh * 0.05,
            width * 0.15
        );

        const platformMesh = new THREE.Mesh(platformGeometry, bodyMaterial);
        platformMesh.position.set(0, heigh / 2 + heigh * 0.03, 0);
        platformMesh.geometry.computeBoundsTree();
        this.add(platformMesh);

        const antennaGeometry = new THREE.CylinderGeometry(
            width * 0.008,
            width * 0.008,
            heigh * 0.8,
            12
        );
        antennaGeometry.computeBoundsTree()
        // Left antena
        const antennaLeft = new THREE.Mesh(antennaGeometry, detailMaterial);
        antennaLeft.position.set(
            -width * 0.24,
            heigh / 2 + heigh * 0.40,
            0
        );
        antennaLeft.rotation.z = Math.PI / 6;
        this.add(antennaLeft);

        // Right antena
        const antennaRight = new THREE.Mesh(antennaGeometry, detailMaterial);
        antennaRight.position.set(
            width * 0.24,
            heigh / 2 + heigh * 0.40,
            0
        );
        antennaRight.rotation.z = -Math.PI / 6;
        this.add(antennaRight);

        const bvhHelperRightAnten = new MeshBVHHelper( antennaRight, 1 );
        this.bvhHelperRightAnten = bvhHelperRightAnten;
        const bvhHelperLeftAnten = new MeshBVHHelper( antennaLeft, 1 );
        this.bvhHelperLeftAnten = bvhHelperLeftAnten;
    }
}

MyTV.prototype.isGroup = true;

export { MyTV };
