import * as THREE from 'three';
import { MyApp } from './MyApp.js';
import { Brush, Evaluator, SUBTRACTION } from '../lib/jsm/math/CSG/three-bvh-csg.js';
import { MeshBVHHelper } from '../lib/jsm/math/three-mesh-bvh.js';
const link = document.createElement( 'a' );
function save( blob, filename ) {

	if ( link.href ) {

		URL.revokeObjectURL( link.href );

	}

	link.href = URL.createObjectURL( blob );
	link.download = filename || 'data.json';
	link.dispatchEvent( new MouseEvent( 'click' ) );

}

function saveString( text, filename ) {

	save( new Blob( [ text ], { type: 'text/plain' } ), filename );

}

class Cave extends THREE.Object3D{
    /**
     * 
     * @param {MyApp} app the application object
     */
    constructor(app, radius) {
        super();
        this.app = app;
        this.radius = radius;

        const caveMesh = this.createObject();

        const bvhHelper = new MeshBVHHelper( caveMesh, 10 );
        bvhHelper.userData.ignoreRaycast = true;
        this.bvhHelper = bvhHelper;
        this.add(caveMesh);

        this.mesh = caveMesh;


    }



    createObject() {       
        const brush1 = new Brush(new THREE.DodecahedronGeometry(this.radius, 2));
        const brush2 = new Brush(new THREE.DodecahedronGeometry(this.radius*0.9, 1));
        const brush3 = new Brush(new THREE.DodecahedronGeometry(this.radius*(2/3), 1));

        // This library requires geometries to have a BVH.
        brush1.geometry.computeBoundsTree();
        brush2.geometry.computeBoundsTree();
        brush3.geometry.computeBoundsTree();

        brush3.position.set(0,0, this.radius * 1.2);
        brush3.updateMatrixWorld();

        const evaluator = new Evaluator();
        const result1 = evaluator.evaluate(brush1, brush2, SUBTRACTION);

        const resultBrush1 = new Brush(result1.geometry.clone());
        resultBrush1.position.copy(result1.position);
        resultBrush1.updateMatrixWorld();
        resultBrush1.geometry.computeBoundsTree();

        const resultMesh = evaluator.evaluate(resultBrush1, brush3, SUBTRACTION);

        const textureLoader = new THREE.TextureLoader();
        
        const diffuseMap = textureLoader.load('textures/slippery-rock1.jpg');
        diffuseMap.wrapS = diffuseMap.wrapT = THREE.RepeatWrapping;
        diffuseMap.repeat.set(20, 20);
        diffuseMap.minFilter = THREE.LinearMipmapLinearFilter;

        const bumpMap = textureLoader.load('textures/slippery-rock1-bump.jpg');
        bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
        bumpMap.repeat.set(20, 20);
        diffuseMap.colorSpace = THREE.SRGBColorSpace

        const bottomCutter = new Brush(
        new THREE.BoxGeometry(this.radius * 4, this.radius * 4, this.radius * 4)
        );
        bottomCutter.position.set(0, -this.radius * 2 - 1, 0);
        bottomCutter.updateMatrixWorld();

        const finalCave = evaluator.evaluate(resultMesh, bottomCutter, SUBTRACTION);
        
        finalCave.castShadow = true;
        finalCave.receiveShadow = true;

        finalCave.material = new THREE.MeshPhongMaterial({ 
            color: '#efefef',
            map: diffuseMap,
            bumpMap: bumpMap,
            bumpScale: 10,
            shininess: 30,
        });
        resultMesh.material = finalCave.material;
        
        finalCave.geometry.computeBoundsTree();
        return finalCave;
    }

}

export {Cave};