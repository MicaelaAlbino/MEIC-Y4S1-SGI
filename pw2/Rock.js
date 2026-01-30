import * as THREE from 'three';
import { MyApp } from './MyApp.js';
import { MeshBVH, MeshBVHHelper } from '../lib/jsm/math/three-mesh-bvh.js';


class Rock extends THREE.Object3D{

    /**
     * 
     * @param {MyApp} app the application object
     * @param {number} radius 
     * @param {number} widthSegm 
     * @param {number} heightSegm 
     */

    constructor(app ,radius, widthSegm, heightSegm){
        super();
        this.app = app;
        const thetaLength = Math.PI/2; // show half the rock
        const geometry =  new THREE.SphereGeometry( radius, widthSegm, heightSegm, 0, Math.PI * 2, 0, thetaLength ); 
        
        const textureLoader = new THREE.TextureLoader();
        
        const diffuseMap = textureLoader.load('textures/slippery-rock1.jpg');
        diffuseMap.wrapS = diffuseMap.wrapT = THREE.RepeatWrapping;
        diffuseMap.repeat.set(1, 1);
        diffuseMap.minFilter = THREE.LinearMipmapLinearFilter;
    
        const bumpMap = textureLoader.load('textures/slippery-rock1-bump.jpg');
        bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
        bumpMap.repeat.set(1, 1);
        diffuseMap.colorSpace = THREE.SRGBColorSpace
        const material = new THREE.MeshPhongMaterial({
            color: '#efefef',
            map: diffuseMap,
            bumpMap: bumpMap,
            bumpScale: 10,
        });
        const mesh = new THREE.Mesh(geometry, material);

        mesh.receiveShadow = true;
        
        this.add(mesh);
        
        geometry.boundsTree = new MeshBVH( geometry );

        const bvhHelper = new MeshBVHHelper( mesh, 1 );
        bvhHelper.userData.ignoreRaycast = true;
        this.bvhHelper = bvhHelper;

        
    }

}

export { Rock };
