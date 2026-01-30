import * as THREE from "three";
import { MyAxis } from "./MyAxis.js";
import { Rock } from "./Rock.js";
import { MyFish } from "./MyFish.js";
import { MyBubble } from "./MyBubble.js";
import { CoralLSystem } from "./CoralLSystem.js";
import { Submarine } from "./Submarine.js";
import { Boid } from "./Boid.js";
import { Heightmap } from "./Heightmap.js";
import { Cave } from './Cave.js';
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree  } from '../lib/jsm/math/three-mesh-bvh.js';
import { MyTV } from './MyTV.js';
import { MarineSnowSystem } from './MarineSnowSystem.js';
import { SandParticle } from "./SandParticle.js";
import { BubbleEmitterSystem } from "./BubbleEmitterSystem.js";

/**
 *  This class contains the contents of out application
 */
class MyContents {
    /**
       constructs the object
       @param {MyApp} app The application object
    */
    constructor(app) {
        this.app = app;
        this.axis = null;
        this.clock = new THREE.Clock();
        this.coralMixer = null;
        this.fishMixers = [];
        this.sandParticles = [];

        this.submarine = null;
        this.keys = {};
        this.tv = null;
        this.marineSnow = null;
        this.fog = null;
        this.bubbleEmitter = null;

        this.warningFlashFrequency = 2.0;
        this.warningFlashTime = 0;

        // Bounding box entities
        this.sharkBBoxes = [];
        this.boidBBoxes = [];
        this.coralBBoxes = [];
        this.caveBBox = null;
        this.submarineBBox = null;

        // raycasting
        THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
        THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
        THREE.Mesh.prototype.raycast = acceleratedRaycast;

        this.highlightedObjects = [];
        this.app.selectionEnabled = true;

        // Setting "firstHitOnly" to true means the Mesh.raycast function will use the
        // bvh "raycastFirst" function to return a result more quickly.
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();

        window.addEventListener("click", (event) => this.onMouseClick(event));

        this.raycaster.setFromCamera(this.mouse, this.app.activeCamera);

        // Listen to key input
        window.addEventListener(
            "keydown",
            (e) => (this.keys[e.key.toLowerCase()] = true)
        );
        window.addEventListener(
            "keyup",
            (e) => (this.keys[e.key.toLowerCase()] = false)
        );

        this.boidGroup = null;
        this.boids = [];
        this.boidParams = {
            numBoids: 30,
            maxSpeed: 0.1,
            maxForce: 0.03,
            neighborRadius: 2.5,
            separationRadius: 0.8,
            avoidanceRadius: 12.0, // danger detection Radius
            bounds: 20,
        };

        this.dangerousEntities = []; // Array for dangerous entities (submarine, sharks)

        this.heightMap = null;

        this.cave = null;
        this.sceneConfig = {
            rocks: {
                formations: 5,
                rocksPerFormation: 3,
                scatterRocks: 6,
                areaRadius: 12,
                minSize: 0.3,
                maxSize: 2.0,
            },
            coralsLSystem: {
                gardens: 6,
                scatterCorals: 15,
                areaRadius: 20,
                minComplexity: 2,
                maxComplexity: 4,
            },
        };
    }

    spawnSandPuff(position) {
        const count = 40;

        for (let i = 0; i < count; i++) {
            const p = new SandParticle(position);
            this.app.scene.add(p);
            this.sandParticles.push(p);
        }
    }

    highlightObject(obj) {
        console.log("Highlight!!");

        const isBox = obj instanceof THREE.Box3Helper;

        if (isBox) {
            console.log("IS BOX!");
            obj.children.forEach(child => {
                if (child.material && child.material.emissive) {
                    child.material.emissive.set(0x00ff00);
                    this.highlightedObjects.push(child);
                }
            });
            return;
        }

        let coralRoot = obj;
        while (coralRoot && !coralRoot.userData.isCoralSystem) {
            coralRoot = coralRoot.parent;
        }

        if (coralRoot && coralRoot.userData.isCoralSystem) {
            console.log("IS CORAL!");

            coralRoot.traverse(child => {
                if (
                    child.isInstancedMesh &&
                    child.material?.isShaderMaterial &&
                    child.material.uniforms?.highlight
                ) {
                    child.material.uniforms.highlight.value = 1.0;
                    this.highlightedObjects.push(child);
                }

                else if (
                    child.isInstancedMesh &&
                    child.material?.isMeshStandardMaterial
                ) {
                    child.material.color.set(0xffff00);
                    this.highlightedObjects.push(child);
                }
            });

            return;
        }

        if (obj.material && obj.material.emissive) {
            obj.material.emissive.set(0x00ff00);
            this.highlightedObjects.push(obj);
        }
    }

    /**
     * Handles the mouse movement click for object selection.
     * @param {MouseEvent} event - The mouse event containing information about the mouse movement.
     */
    onMouseClick(event) {
        console.log(this.app.selectionEnabled);

        // restore previous object 
        if (this.highlightedObjects) {
            this.highlightedObjects.forEach(o => {
                if (o.material) {
                    if (o.material.isShaderMaterial && o.material.uniforms.highlight !== undefined) {
                        o.material.uniforms.highlight.value = 0.0;
                    } else if (o.material.emissive) {
                        o.material.emissive.set(0x000000);
                    } else if (o.material.isMeshStandardMaterial) {
                        o.material.color.set("#ff99aa"); // original color of the corals
                    }
                }
            });
        }
        this.highlightedObjects = [];
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.app.activeCamera);

        const intersects = this.raycaster.intersectObjects(this.app.scene.children, true).filter(i => !i.object.userData.ignoreRaycast);
        console.log("Intersects: ", intersects)
        if (intersects.length > 0) {
            const hit = intersects[0];
            if (hit.object === this.heightMap.mesh || hit.object.parent === this.heightMap) {
                this.spawnSandPuff(hit.point.clone());
            }
        }
        if (!this.app.selectionEnabled) return; 

        if (intersects.length > 0) {

            const hit = intersects[0].object;
            
            this.highlightObject(hit);
            
            
            console.log("Intersection with object!");
            console.log(intersects[0]);
        }

    }

    recreateBoidSchool() {
        if (this.boidGroup) {
            this.app.scene.remove(this.boidGroup);
            this.boidGroup = null;
        }

        // Clear the boids array
        this.boids = [];

        // Create new boid school
        this.createBoidSchool();

        // Update the previous count
        this.previousNumBoids = this.boidParams.numBoids;
    }

    createBoidSchool() {
        if (this.boidGroup) {
            this.app.scene.remove(this.boidGroup);
        }

        this.boidGroup = new THREE.Group();
        this.boidGroup.name = "BoidGroup";
        this.app.scene.add(this.boidGroup);

        // for each boid, create a fish and use its mesh (cloning existing fishes was creating errors)
        for (let index = 0; index < this.boidParams.numBoids; index++) {
            let fishi = new MyFish(this, 0.2, 0.3, 0.6, 0x0000ff);
            fishi.lod.position.set(
                (Math.random() - 0.5) * this.boidParams.bounds * 1.5,
                (Math.random() - 0.5) * this.boidParams.bounds * 0.6 + 2,
                (Math.random() - 0.5) * this.boidParams.bounds * 1.5
            );

            this.boidGroup.add(fishi.lod);
            const boid = new Boid(fishi, this.boidParams);
            this.boids.push(boid);
        }
    }

    createRockFormations() {
        this.rockGroup = new THREE.Group();
        this.rockGroup.name = "RockGroup";

        const config = this.sceneConfig.rocks;

        for (let i = 0; i < config.formations; i++) {
            const angle = (i / config.formations) * Math.PI * 2;
            const distance = (Math.random() * 0.5 + 0.7) * config.areaRadius;

            const formationX = Math.cos(angle) * distance;
            const formationZ = Math.sin(angle) * distance;

            for (let j = 0; j < config.rocksPerFormation; j++) {
                const rock = this.createSingleRock(
                    formationX + (Math.random() - 0.5) * 3,
                    formationZ + (Math.random() - 0.5) * 3
                );
                this.rockGroup.add(rock);
                rock.bvhHelper.userData.ignoreRaycast = true;
                this.helpersGroup.add(rock.bvhHelper);
            }
        }

        for (let i = 0; i < config.scatterRocks; i++) {
            const rock = this.createSingleRock(
                (Math.random() - 0.5) * config.areaRadius * 1.8,
                (Math.random() - 0.5) * config.areaRadius * 1.8
            );
            this.rockGroup.add(rock);
        }

        this.app.scene.add(this.rockGroup);
    }

    createSingleRock(x, z) {
        const config = this.sceneConfig.rocks;
        const size =
            Math.random() * (config.maxSize - config.minSize) + config.minSize;
        const segments = Math.floor(Math.random() * 4) + 18;
        const rings = Math.floor(Math.random() * 3) + 12;

        const rock = new Rock(this, size, segments, rings);
        rock.position.set(x, 0, z);

        return rock;
    }

    createLSystemCoralGardens() {
        this.coralSGroup = new THREE.Group();
        this.coralSGroup.name = "CoralLSystemGroup";
        const config = this.sceneConfig.coralsLSystem;

        for (let i = 0; i < config.gardens; i++) {
            const angle = (i / config.gardens) * Math.PI * 2;
            const distance = (Math.random() * 0.4 + 0.6) * config.areaRadius;

            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;

            const coral = this.createSingleLSystemCoral(x, z);
            this.coralSGroup.add(coral);
        }

        for (let i = 0; i < config.scatterCorals; i++) {
            const x = (Math.random() - 0.5) * config.areaRadius * 2;
            const z = (Math.random() - 0.5) * config.areaRadius * 2;

            const coral = this.createSingleLSystemCoral(
                x,
                z,

                true
            );
            this.coralSGroup.add(coral);
        }

        this.app.scene.add(this.coralSGroup);
    }

    createSingleLSystemCoral(x, z, isSmall = false) {
        const scale = isSmall
            ? 5 + Math.random() * 0.4 // 0.3-0.7 for small corals
            : 8 + Math.random() * 0.6; // 0.8-1.4 for big corals

        const complexity = isSmall ? 3 : 5;

        const coral = new CoralLSystem(
            this.app,
            complexity,
            0.3, // branchLength base
            0.6, // shrinkL
            0.6, // shrinkW
            0.1, // topRadius base
            0.2 // bottomRadius base
        );

        coral.scale.setScalar(scale);
        coral.position.set(x, -0.3 * scale, z); // Burry part of the bulb


        return coral;
    }

    setupLights(){
        const lightBlue = '0x70BEC7';
        const underwaterLight = new THREE.DirectionalLight( 0x70BEC7, 1.0); // light blue
        const height = 40;
        underwaterLight.position.set(0, height, 0); // above the scene
        underwaterLight.castShadow = true;
        // frustum
        const w = 40;
        const d = height + 5; // wiggle room for height map differences
        underwaterLight.shadow.camera.left   = -w;
        underwaterLight.shadow.camera.right  =  w;
        underwaterLight.shadow.camera.top    =  w;
        underwaterLight.shadow.camera.bottom = -w;
        underwaterLight.shadow.camera.near   =  height/2; // ceilling
        underwaterLight.shadow.camera.far    =  d;  // floor
        
        underwaterLight.shadow.mapSize.set(1024,1024); // lower to 512, 512 if performance drops

        this.app.scene.add(underwaterLight);
        const helper = new THREE.DirectionalLightHelper( underwaterLight, 5 );
        helper.userData.ignoreRaycast = true;
        this.helpersGroup.add( helper );

        const cameraHelper = new THREE.CameraHelper(underwaterLight.shadow.camera);
        cameraHelper.userData.ignoreRaycast = true;
        this.helpersGroup.add(cameraHelper);


        
    }

    setupSubLight(){
        if (this.submarine){

            // Compute local axes
            const forward = new THREE.Vector3(1, 0, 0)
                .applyQuaternion(this.submarine.quaternion)
                .normalize();
            const side = new THREE.Vector3(0, 0, 1)
                .applyQuaternion(this.submarine.quaternion)
                .normalize();
            const up = new THREE.Vector3(0, 1, 0)
                .applyQuaternion(this.submarine.quaternion)
                .normalize();

            this.subSpotLight = new THREE.SpotLight(
                0xffe5aa,
                300,
                20,
                THREE.MathUtils.degToRad(30),
                0.3,
                2.1
            );

            const offset = new THREE.Vector3()
            .addScaledVector(side, 0) // z axis
            .addScaledVector(up, 1.0) // y axis
            .addScaledVector(forward, 12.25); // x axis

            this.subSpotLight.position.copy(this.submarine.position).add(offset);
            const lookTarget = this.submarine.position.clone().addScaledVector(up, -5).addScaledVector(forward, 15);
            this.subSpotLight.target.position.copy(lookTarget);

            this.subSpotLight.castShadow = true;
            this.app.scene.add(this.subSpotLight);
            this.app.scene.add(this.subSpotLight.target);
    
            this.subSpotLightHelper = new THREE.SpotLightHelper(this.subSpotLight);
            this.subSpotLightHelper.userData.ignoreRaycast = true;
            this.helpersGroup.add(this.subSpotLightHelper);

            this.warningLight = new THREE.SpotLight(
                0xff0000,
                150,
                50,
                THREE.MathUtils.degToRad(30),
                0.3,
                2
            );
            const offsetW = new THREE.Vector3()
            .addScaledVector(side, 0) // z axis
            .addScaledVector(up, 9) // y axis
            .addScaledVector(forward, 10); // x axis

            this.warningLight.position.copy(this.submarine.position).add(offsetW);
            const lookTargetW = this.submarine.position.clone().addScaledVector(up, 5).addScaledVector(forward, 15);
            this.warningLight.target.position.copy(lookTargetW);

            this.warningLight.castShadow = true;
            this.app.scene.add(this.warningLight);
            this.app.scene.add(this.warningLight.target);
    
            this.warningLightHelper = new THREE.SpotLightHelper(this.warningLight);
            this.warningLightHelper.userData.ignoreRaycast = true;
            this.helpersGroup.add(this.warningLightHelper);

        }


    }

    /**
     * initializes the contents
     */
    init() {
        this.helpersGroup = new THREE.Group();

        if (this.heightMap == null) {
            this.heightMap = new Heightmap(this, this.app.renderer.capabilities.getMaxAnisotropy());
            this.heightMap.scale.set(20, 10, 20);
            this.heightMap.position.y = -5;
            this.app.scene.add(this.heightMap);


        }

        if (this.marineSnow === null) {
            const snow = new MarineSnowSystem();
            this.marineSnow = snow;
            this.marineSnow.userData.ignoreRaycast = true;
            this.marineSnow.traverse(child => {
                if (child.isMesh) child.userData.ignoreRaycast = true;
            });
            this.app.scene.add(this.marineSnow);

        }

        if (this.fog === null){ // IF FOG GETS IN THE WAY COMMENT THIS IF SECTION
            const fog = new THREE.FogExp2( '#FBFBFB', 0.007 );
            this.fog = fog;
            this.app.scene.fog = fog;

        }

        if (this.bubbleEmitter === null) {
            const source = new THREE.Vector3(-7, 0.5, 4.5);
            const maxBubbles = 30;
            this.bubbleEmitter = new BubbleEmitterSystem(source, maxBubbles );
            this.app.scene.add(this.bubbleEmitter);
        }

        if (this.tv == null) {
            const tv = new MyTV(this, 2, 3, 2);
            this.tv = tv
            tv.position.set(12, 1, 8);
            tv.rotation.x = -Math.PI / 10; // inclina para trás
            tv.rotation.z = -Math.PI / 10;
            this.app.scene.add(tv);
            tv.bvhHelper.userData.ignoreRaycast = true;
            tv.bvhHelperLeftAnten.userData.ignoreRaycast = true;
            tv.bvhHelperRightAnten.userData.ignoreRaycast = true;
            this.helpersGroup.add(tv.bvhHelper);
            this.helpersGroup.add(tv.bvhHelperLeftAnten);
            this.helpersGroup.add(tv.bvhHelperRightAnten);

        }
        if (this.submarine == null) {
            const submarine = new Submarine(this);
            this.submarine = submarine;
            submarine.position.set(-8, 10, -5);
            this.app.scene.add(submarine);
        }


        this.createBoidSchool();

        this.sharkGroup = new THREE.Group();
        this.sharkGroup.name = "SharkGroup";

        // Tubarão 1
        const shark1 = new MyFish(this, 0.8, 1.5, 2.5, 0x404040); // Cinzento escuro
        shark1.lod.position.set(-5, 4, -3);
        // shark1.traverse((child) => {
        //     if (child.isMesh) {
        //         child.material.map = this.textures.fish;
        //         child.material.needsUpdate = true;
        //     }
        // });

        // Tubarão 2
        const shark2 = new MyFish(this, 0.6, 1.2, 2.0, 0x1a3a52); // Azul escuro
        shark2.lod.position.set(6, 5, 4);
        // shark2.traverse((child) => {
        //     if (child.isMesh) {
        //         child.material.map = this.textures.fish;
        //         child.material.needsUpdate = true;
        //     }
        // });

        this.sharkGroup.add(shark1, shark2);
        this.app.scene.add(this.sharkGroup);


        this.animateFishOnPath(
            shark1.lod,
            this.generateRandomPath(new THREE.Vector3(-2, 4, 0), 8, 7),
            20
        );

        this.animateFishOnPath(
            shark2.lod,
            this.generateRandomPath(new THREE.Vector3(3, 5, 2), 8, 6),
            18
        );

        this.fishGroup = new THREE.Group();
        this.fishGroup.name = "FishGroup";

        const fish1 = new MyFish(this, 0.3, 0.6, 1, 0xff9100);
        fish1.lod.position.set(1, 5, 1.5);

        const fish2 = new MyFish(this, 0.3, 0.5, 1, 0x00ffd0);
        fish2.lod.position.set(1.5, 4.5, 1);

        const fish3 = new MyFish(this, 0.1, 0.3, 1, 0xff0090);
        fish3.lod.position.set(0.75, 5.5, 2);

        const fish4 = new MyFish(this, 0.25, 0.5, 1, 0xffff00);
        fish4.lod.position.set(2, 4, 3);

        const fish5 = new MyFish(this, 0.2, 0.4, 1, 0xff00ff);
        fish5.lod.position.set(3.5, 5.5, 2.5);

        this.fishGroup.add(fish1, fish2, fish3, fish4, fish5);
        this.app.scene.add(this.fishGroup);

        // Aplicar texturas aos peixes
        // [fish1, fish2, fish3, fish4, fish5].forEach((fish) => {
        //     fish.traverse((child) => {
        //         if (child.isMesh) {
        //             child.material.map = this.textures.fish;
        //             child.material.needsUpdate = true;
        //         }
        //     });
        // });

        this.animateFishOnPath(
            fish1.lod,
            this.generateRandomPath(new THREE.Vector3(3, 5, 3), 6, 4),
            12
        );

        this.animateFishOnPath(
            fish2.lod,
            this.generateRandomPath(new THREE.Vector3(4, 4.5, 4), 5, 5),
            15
        );

        this.animateFishOnPath(
            fish3.lod,
            this.generateRandomPath(new THREE.Vector3(2, 5.5, 4), 7, 3),
            10
        );

        this.animateFishOnPath(
            fish4.lod,
            this.generateRandomPath(new THREE.Vector3(5, 4, 5), 6, 4.5),
            13
        );

        this.animateFishOnPath(
            fish5.lod,
            this.generateRandomPath(new THREE.Vector3(3.5, 5.5, 2.5), 8, 3.5),
            11
        );

        // this.bubbleGroup = new THREE.Group();
        // this.bubbleGroup.name = "BubbleGroup";

        // const bubble1 = new MyBubble(this, 0.2);
        // bubble1.position.set(1, 6, 3.8);

        // const bubble2 = new MyBubble(this, 0.5);
        // bubble2.position.set(1, 8, 3.5);

        // const bubble3 = new MyBubble(this, 0.3);
        // bubble3.position.set(1, 7, 3.2);

        // this.bubbleGroup.add(bubble1, bubble2, bubble3);
        // this.app.scene.add(this.bubbleGroup);

        this.createRockFormations();
        this.createLSystemCoralGardens();

        // adding animations to corals
        this.animateCorals();

        // add the cave
        if (this.cave == null) {
            const caveRadius = 16;
            this.cave = new Cave(this, caveRadius);
            this.cave.position.set(caveRadius + 1, 0, -caveRadius - 1);
            this.cave.rotation.y = -THREE.MathUtils.degToRad(45);
            this.app.scene.add(this.cave);
        }

        this.setupLights();
        this.setupSubLight();
        const hits = this.raycaster.intersectObject(this.cave.mesh, true);

        this.addBoundingBoxes();
        this.cave.bvhHelper.userData.ignoreRaycast = true;
        this.helpersGroup.add(this.cave.bvhHelper);
        this.app.scene.add(this.helpersGroup);
        this.helpersGroup.visible = false;

        this.addDangerousEntities();
    }

    addDangerousEntities(){
        // Add cave to dangeours entities
        this.dangerousEntities.push([this.cave, this.caveBBox]);
        // Add submarine to dangerous entities
        this.dangerousEntities.push([this.submarine, this.submarineBBox]);
        // Add sharks to dangerous entities
        for (const sharkTuple of this.sharkBBoxes){
            this.dangerousEntities.push(sharkTuple);
        } 

    }


    addBoundingBoxes(){
        // add bounding box to submarine
        this.submarineBBox = new THREE.Box3().setFromObject(this.submarine);
        const bboxHelper = new THREE.Box3Helper(this.submarineBBox, 0xffff00); // visualize submarine box in yellow
        bboxHelper.userData.ignoreRaycast = true;
        this.helpersGroup.add(bboxHelper);

        // add bounding box to cave
        this.caveBBox = new THREE.Box3().setFromObject(this.cave);
        const bboxHelperCave = new THREE.Box3Helper(this.caveBBox, 0xffff00); // visualize submarine box in yellow
        this.helpersGroup.add(bboxHelperCave);

        // add bounding box to sharks
        for (const shark of this.sharkGroup.children){
            const sharkBBox = new THREE.Box3().setFromObject(shark);
            this.sharkBBoxes.push([shark, sharkBBox]);
            const bboxHelperShark = new THREE.Box3Helper(sharkBBox, 0x0000ff);
            bboxHelperShark.userData.ignoreRaycast = true;
            this.helpersGroup.add(bboxHelperShark); 
        }

        // add bounding boxes to boids
        this.addBoundingBoxesBoids();

        // add bounding boxes for corals
        console.log("Coral Group:");
        console.log(this.coralSGroup);
        for (const coral of this.coralSGroup.children){
            const coralBBox = new THREE.Box3().setFromObject(coral);
            this.coralBBoxes.push([coral, coralBBox]);
            const bboxHelperCoral = new THREE.Box3Helper(coralBBox, 0xff0000);
            bboxHelperCoral.userData.ignoreRaycast = true;
            this.helpersGroup.add(bboxHelperCoral);
        }
    }

    addBoundingBoxesBoids(){
        for (const boid of this.boids){
            const boidBBox = new THREE.Box3().setFromObject(boid.fish.lod);
            boid.bbox = boidBBox;
            const bboxHelperBoid = new THREE.Box3Helper(boidBBox, 0x0000ff);
            bboxHelperBoid.userData.ignoreRaycast = true;
            this.helpersGroup.add(bboxHelperBoid);
            this.boidBBoxes.push({
                boid,
                box: boidBBox,
                helper: bboxHelperBoid
            }); 
        }
    }

    removeBoundingBoxesBoids() {
        for (const entry of this.boidBBoxes) {
            if (entry.helper) {
                this.app.scene.remove(entry.helper);
                this.helpersGroup.remove(entry.helper);
                entry.helper.geometry.dispose();
                entry.helper.material.dispose();
            }
        }

        this.boidBBoxes = [];
    }


    animateCorals() {
        const animatedCoralGroupObj = new THREE.AnimationObjectGroup();
        // group every mesh of every coral in the same mixer
        for (const coral of this.coralSGroup.children) {
            coral.traverse((childMesh) => {
                if (childMesh.isMesh) {
                    animatedCoralGroupObj.add(childMesh);
                }
            });
        }

        const coralMixer = new THREE.AnimationMixer(animatedCoralGroupObj);
        this.coralMixer = coralMixer;
        const q0 = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(0, 0, 0)
        ); // neutral
        const q1 = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(0, 0, 0.1)
        ); // sway right
        const q2 = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(0, 0, -0.15)
        ); // sway left
        const q3 = new THREE.Quaternion().setFromEuler(
            new THREE.Euler(0, 0, -0.05)
        );
        const q4 = q0; // back center
        const quaternionValues = [
            q0.x,
            q0.y,
            q0.z,
            q0.w,
            q1.x,
            q1.y,
            q1.z,
            q1.w,
            q2.x,
            q2.y,
            q2.z,
            q2.w,
            q3.x,
            q3.y,
            q3.z,
            q3.w,
            q4.x,
            q4.y,
            q4.z,
            q4.w,
        ];
        const quaternionKF = new THREE.QuaternionKeyframeTrack(
            ".quaternion",
            [0, 1, 2, 3, 4],
            quaternionValues
        );

        // Lenght of each track (time intervals) doesn't have to be the same but animation is smoother when that happens
        const clip = new THREE.AnimationClip("coralsway", -1, [quaternionKF]); //, opacityKF
        const action = coralMixer.clipAction(clip);
        action.play();
    }

    /**
     * Generates a random path for fish animation
     * @param {THREE.Vector3} centerPos - center position of the path
     * @param {number} numPoints - number of points in the path
     * @param {number} radius - radius of the path area
     * @returns {Array<THREE.Vector3>} array of positions forming a path
     */
    generateRandomPath(centerPos, numPoints, radius) {
        const path = [];

        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            const randomOffset = Math.random() * 0.5 + 0.5; // 0.5 to 1.0

            const x = centerPos.x + Math.cos(angle) * radius * randomOffset;
            const y = centerPos.y + (Math.random() - 0.5) * radius * 0.3; // Less variation in Y
            const z = centerPos.z + Math.sin(angle) * radius * randomOffset;

            path.push(new THREE.Vector3(x, y, z));
        }

        // Close the loop by returning to the first point
        path.push(path[0].clone());

        return path;
    }

    /**
     * Animates a fish along a path with rotation at vertices
     * @param {THREE.Object3D} fishLod - the fish LOD object
     * @param {Array<THREE.Vector3>} path - array of positions (vertices of the path)
     * @param {number} duration - total duration of the animation in seconds
     */
    animateFishOnPath(fishLod, path, duration) {
        // Create keyframe tracks for position
        const times = [];
        const positionValues = [];

        for (let i = 0; i < path.length; i++) {
            times.push((i / (path.length - 1)) * duration);
            positionValues.push(path[i].x, path[i].y, path[i].z);
        }

        const positionKF = new THREE.VectorKeyframeTrack(
            ".position",
            times,
            positionValues
        );

        // Create quaternion track for rotation at each vertex
        const quaternionValues = [];
        const axis = new THREE.Vector3(0, 1, 0);

        for (let i = 0; i < path.length; i++) {
            const current = path[i];
            const next = path[(i + 1) % path.length];

            // Calculate direction to next point
            const direction = new THREE.Vector3().subVectors(next, current);
            direction.y = 0;
            direction.normalize();

            // Calculate rotation angle to face the next point
            const angle = Math.atan2(direction.x, direction.z);
            const quaternion = new THREE.Quaternion();
            quaternion.setFromAxisAngle(axis, angle);

            quaternionValues.push(
                quaternion.x,
                quaternion.y,
                quaternion.z,
                quaternion.w
            );
        }

        const quaternionKF = new THREE.QuaternionKeyframeTrack(
            ".quaternion",
            times,
            quaternionValues
        );

        // Create animation clip
        const clip = new THREE.AnimationClip("fishQuadPath", duration, [
            positionKF,
            quaternionKF,
        ]);

        // Create mixer and play animation
        const mixer = new THREE.AnimationMixer(fishLod);
        const action = mixer.clipAction(clip);
        action.play();

        this.fishMixers.push(mixer);
    }

    /**
     * updates the contentss
     * this method is called from the render method of the app
     *
     */
    update() {
        const deltaSeconds = this.clock.getDelta();

        if (this.marineSnow){
            this.marineSnow.update(deltaSeconds);
        }

        if (this.bubbleEmitter){
            this.bubbleEmitter.update(deltaSeconds, this.app.activeCamera);
        }

        if (this.coralMixer) {
            this.coralMixer.update(deltaSeconds);
        }
        this.coralSGroup.traverse((child) => {
            if (child.isMesh && child.material && child.material.uniforms && child.material.uniforms.time) {
                child.material.uniforms.time.value += 0.1;
            }
        });
        if (this.previousNumBoids !== this.boidParams.numBoids) {
            console.log(
                `Recreating boid school: ${this.previousNumBoids} -> ${this.boidParams.numBoids}`
            );
            this.removeBoundingBoxesBoids();
            this.recreateBoidSchool();
            this.addBoundingBoxesBoids();
        }

        // Update animated fish with keyframe paths
        this.fishMixers.forEach((mixer) => {
            mixer.update(deltaSeconds);

        });

        this.fishGroup.children.forEach((element) => {
            element.update_movement();
        });

        // Atualizar movimento dos tubarões (skeleton animation)
        this.sharkGroup.children.forEach((shark) => {
            if (shark.update_movement) {
                shark.update_movement();
            }
        });

        // Can only move submarine if not using free-fly camera
        if (!(this.app.activeCameraName === "Free-fly")) {
            // Movement controls

            // Forward / Backwards
            if (this.keys["w"]) {
                console.log("CAMERA NAME: ", this.app.activeCameraName);
                this.submarine.forwardSpeed = Math.min(
                    this.submarine.forwardSpeed + deltaSeconds,
                    this.submarine.maxSpeed
                );
            }
            if (this.keys["s"]) {
                this.submarine.forwardSpeed = Math.max(
                    this.submarine.forwardSpeed - deltaSeconds,
                    -this.submarine.maxSpeed
                );
            }
            // Rotation + / - in y axis
            if (this.keys["a"])
                this.submarine.rotationSpeed = this.submarine.turnSpeed;
            else if (this.keys["d"])
                this.submarine.rotationSpeed = -this.submarine.turnSpeed;
            else this.submarine.rotationSpeed = 0;

            // Rotation + / - in z axis
            if (this.keys["z"])
                this.submarine.verticalRotationSpeed = this.submarine.turnSpeed;
            else if (this.keys["c"])
                this.submarine.verticalRotationSpeed =
                    -this.submarine.turnSpeed;
            else this.submarine.verticalRotationSpeed = 0;

            // Ascend / Descend
            if (this.keys["p"])
                this.submarine.verticalSpeed = Math.min(
                    this.submarine.verticalSpeed + deltaSeconds,
                    this.submarine.maxVerticalSpeed
                );
            else if (this.keys["l"])
                this.submarine.verticalSpeed = Math.max(
                    this.submarine.verticalSpeed - deltaSeconds,
                    -this.submarine.maxVerticalSpeed
                );
            // else this.submarine.verticalSpeed = 0; // Uncommenting makes it so submarine only moves when pressing a key
        }

        if (this.subSpotLight){
            this.updateSubSpotLight(deltaSeconds);
        }

        if (this.app.activeCameraName == "Submarine") {
            this.updateCameraSubmarine();
        }
        this.submarine.update(deltaSeconds);

        this.boids.forEach((boid) =>
            boid.update(this.boids, this.camera, this.dangerousEntities)
        ); //update the flocking with avoidance

        //LOGS PARA CONFIRMAR SE ESTA A TER PERIGO
        this.boids.forEach((boid) => {
            let inDanger = false;
            let dangerSource = null;

            this.dangerousEntities.forEach((entity, index) => {
                if (entity && entity.position) {
                    const dist = boid.position.distanceTo(entity.position);
                    if (dist < this.boidParams.avoidanceRadius) {
                        inDanger = true;
                        dangerSource = index; //guardar qual entidade
                    }
                }
            });

            // Print quando em perigo
            if (inDanger && Math.random() < 0.05) {
                // 5% das vezes para não spammar
                const names = ["🚢 Submarino", "🦈 Tubarão 1", "🦈 Tubarão 2"];

            }
        });
        this.updateBoundingBoxes();
        this.sandParticles = this.sandParticles.filter(p => {
            const alive = p.update(deltaSeconds);

            if (!alive || p.position.y <= this.heightMap.position.y) {
                this.app.scene.remove(p);
                return false;
            }
            return true;
        });
    }

    updateBoundingBoxes(){
        this.submarineBBox.setFromObject(this.submarine);

        for (const [shark, sharkBBox] of this.sharkBBoxes){
            sharkBBox.setFromObject(shark);
        }
        for (const {boid, box, helper} of this.boidBBoxes){
            box.setFromObject(boid.fish.lod);
        }
    }

    updateSubSpotLight(delta){
        const forward = new THREE.Vector3(1, 0, 0)
            .applyQuaternion(this.submarine.quaternion)
            .normalize();
        const up = new THREE.Vector3(0, 1, 0)
            .applyQuaternion(this.submarine.quaternion)
            .normalize();

        const offset = new THREE.Vector3()
        .addScaledVector(up, 1) // y axis
        .addScaledVector(forward, 12.25); // x axis
        // Compute offset every frame
        this.subSpotLight.position.copy(this.submarine.position).add(offset);
        const targetOffset = new THREE.Vector3()
        .addScaledVector(up, -5)
        .addScaledVector(forward, 15);

        this.subSpotLight.target.position.copy(this.submarine.position).add(targetOffset);
        this.subSpotLight.target.updateMatrixWorld(); // important

        const offsetW = new THREE.Vector3()
            .addScaledVector(up, 9) // y axis
            .addScaledVector(forward, 10); // x axis
        const targetOffsetW = new THREE.Vector3()
        .addScaledVector(up, -5)
        .addScaledVector(forward, 15);

        this.warningLight.position.copy(this.submarine.position).add(offsetW);

        this.warningLight.target.position.copy(this.submarine.position).add(targetOffsetW);
        this.warningLight.target.updateMatrixWorld(); // important
        this.warningFlashTime += delta;

        const flash =
            Math.sin(this.warningFlashTime * Math.PI * 2 * this.warningFlashFrequency);

        const intensityFactor = Math.max(0, flash);

        this.warningLight.intensity =
            150 * intensityFactor;

    }
    updateCameraSubmarine() {
        const sub = this.submarine;

        // Compute local axes
        const forward = new THREE.Vector3(1, 0, 0)
            .applyQuaternion(sub.quaternion)
            .normalize();
        const side = new THREE.Vector3(0, 0, 1)
            .applyQuaternion(sub.quaternion)
            .normalize();
        const up = new THREE.Vector3(0, 1, 0)
            .applyQuaternion(sub.quaternion)
            .normalize();

        // Camera offset
        const offset = new THREE.Vector3()
            .addScaledVector(side, 0) // z axis
            .addScaledVector(up, 9) // y axis
            .addScaledVector(forward, 10); // x axis

        // Set camera position relative to submarine
        this.app.activeCamera.position.copy(sub.position).add(offset);

        // Make camera look in the same direction the submarine is facing
        //const lookTarget = new THREE.Vector3()
        const lookTarget = sub.position.clone().addScaledVector(up, 5).addScaledVector(forward, 15);
        this.app.activeCamera.lookAt(lookTarget);
    }
}

export { MyContents };
