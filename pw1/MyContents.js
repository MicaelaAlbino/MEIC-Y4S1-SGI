import * as THREE from "three";
import { MyAxis } from "./MyAxis.js";
import { MyTable } from "./MyTable.js";
import { MyJar } from "./MyJar.js";

import { MyLamp } from "./MyLamp.js";
import { MyCup } from "./MyCup.js";
import { MyPainting } from "./MyPainting.js";
import { MyPedestal } from "./MyPedestal.js";
import { MyBench } from "./MyBench.js";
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
        this.lampObj = null;
        this.cup1 = null;
        this.cup2 = null;
        this.painting1 = null;
        this.painting2 = null;
        this.painting3 = null;
        this.painting4 = null;
        this.rubixMesh = null;
        this.pedestal = null;
        this.bench1 = null;
        this.bench2 = null;

        // box related attributes
        this.boxMesh = null;
        this.boxMeshSize = 1.0;
        this.boxEnabled = false;
        this.lastBoxEnabled = null;
        this.boxDisplacement = new THREE.Vector3(0, 2, 0);

        //spotlight

        this.spotLight = null;
        this.spotLightHelper = null;

        // plane related attributes
        this.diffusePlaneColor = "#fab368";
        this.diffuseWallColor = "#535353";
        this.specularPlaneColor = "#777777";
        this.planeShininess = 30;
        this.wallTexture = new THREE.TextureLoader().load("textures/wall2.jpg");
        this.wallTexture.wrapS = THREE.MirroredRepeatWrapping;
        this.wallTexture.wrapT = THREE.MirroredRepeatWrapping;
        this.wallTexture.repeat.set(5, 5);

        this.wallTexture2 = new THREE.TextureLoader().load(
            "textures/wall2.jpg"
        );
        this.wallTexture2.wrapS = THREE.MirroredRepeatWrapping;
        this.wallTexture2.wrapT = THREE.MirroredRepeatWrapping;
        this.wallTexture2.repeat.set(0.5, 0.5);

        const texture = new THREE.TextureLoader().load("textures/floor.png");
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(10, 10);

        // rubix cube related attributes
        const rubix_texture = new THREE.TextureLoader().load(
            "textures/rubix_cube.jpg"
        );
        this.rubixCubeMaterial = new THREE.MeshPhongMaterial({
            map: rubix_texture,
            color: "#ffffffff",
            specular: "#ffffffff",
            shininess: 80,
        });
        this.windowTexture = new THREE.TextureLoader().load(
            "textures/window.jpg"
        );
        this.windowTexture.wrapS = THREE.ClampToEdgeWrapping;
        this.windowTexture.wrapT = THREE.ClampToEdgeWrapping;

        this.windowTexture.repeat.set(2, 2);
        this.windowTexture.offset.set(-0.5, -0.5);

        this.windowMaterial = new THREE.MeshPhongMaterial({
            map: this.windowTexture,
        });

        this.planeMaterial = new THREE.MeshPhongMaterial({
            map: texture,
            color: this.diffusePlaneColor, //  "#808080",
            specular: this.specularPlaneColor, //  "#808080",
            emissive: "#000000",
            shininess: this.planeShininess, // 100,
        });
    }

    /**
     * builds the box mesh with material assigned
     */
    buildBox() {
        let boxMaterial = new THREE.MeshPhongMaterial({
            color: "#ffff77",
            specular: "#000000",
            emissive: "#000000",
            shininess: 90,
        });

        // Create a Cube Mesh with basic material
        let box = new THREE.BoxGeometry(
            this.boxMeshSize,
            this.boxMeshSize,
            this.boxMeshSize
        );
        this.boxMesh = new THREE.Mesh(box, boxMaterial);
        this.boxMesh.rotation.x = -Math.PI / 2;
        this.boxMesh.position.y = this.boxDisplacement.y;
    }

    updateWindowWrapMode(mode) {
        if (!this.windowTexture) return;

        if (mode === "ClampToEdge") {
            this.windowTexture.wrapS = THREE.ClampToEdgeWrapping;
            this.windowTexture.wrapT = THREE.ClampToEdgeWrapping;
        } else if (mode === "Repeat") {
            this.windowTexture.wrapS = THREE.RepeatWrapping;
            this.windowTexture.wrapT = THREE.RepeatWrapping;
        }

        this.windowTexture.needsUpdate = true; // atualizar a textura na GPU, sem esta linha as alteração não são feitas
    }

    createRubixCube() {
        let geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2);
        let material = this.rubixCubeMaterial;
        this.rubixMesh = new THREE.Mesh(geometry, material);
        this.rubixMesh.position.set(0, 3.345, 4.4);
        this.app.scene.add(this.rubixMesh);
    }

    /**
     * initializes the contents
     */
    init() {
        // create once

        if (this.rubixMesh === null) {
            this.createRubixCube();
        }
        if (this.axis === null) {
            // create and attach the axis to the scene
            this.axis = new MyAxis(this);
            this.app.scene.add(this.axis);
        }

        const table = new MyTable(this, 4, 2, 0.1, 0.2, 2);
        this.app.scene.add(table);
        const jar = new MyJar(this, 0.2, 0.6);
        jar.position.set(0.3, 2.07, -0.5);
        this.app.scene.add(jar);

        if (this.lampObj === null) {
            // create and attach the axis to the scene
            this.lampObj = new MyLamp(this, 0.5, 0.5);
            this.app.scene.add(this.lampObj);
            this.lampObj.position.set(1.25, 2.1, 0);
        }

        if (this.cup1 === null) {
            this.cup1 = new MyCup(this, 0.4, 0.1);
            this.app.scene.add(this.cup1);
            this.cup1.position.set(0.5, 2.1, 0.23);
        }
        if (this.cup2 === null) {
            this.cup2 = new MyCup(this, 0.2, 0.1);
            this.app.scene.add(this.cup2);
            this.cup2.position.set(0.2, 2.1, 0.1);
        }
        if (this.pedestal === null) {
            this.pedestal = new MyPedestal(this, 3, 0.5);
            this.app.scene.add(this.pedestal);
            this.pedestal.position.set(0, 0, 4.4);
        }

        if (this.bench1 === null) {
            this.bench1 = new MyBench(this, 1.2, 0.5);
            this.app.scene.add(this.bench1);
            this.bench1.position.set(0.5, 0, -1.15);
        }

        if (this.bench2 === null) {
            this.bench2 = new MyBench(this, 1.4, 0.5);
            this.app.scene.add(this.bench2);
            this.bench2.position.set(-1, 0, -1.23);
        }

        if (this.painting1 === null) {
            this.painting1 = new MyPainting(
                this,
                2.5,
                2,
                0.2,
                "textures/lily.jpeg"
            );
            this.app.scene.add(this.painting1);
            this.painting1.position.set(2, 3, -4.899);
        }
        if (this.painting2 === null) {
            this.painting2 = new MyPainting(
                this,
                2,
                3,
                0.2,
                "textures/luna.jpeg"
            );
            this.app.scene.add(this.painting2);
            this.painting2.rotation.y = Math.PI;
            this.painting2.position.set(-3, 4.5, 4.899);
        }
        if (this.painting3 === null) {
            this.painting3 = new MyPainting(
                this,
                2,
                2,
                0.2,
                "textures/pizzi_1.jpeg"
            );
            this.app.scene.add(this.painting3);
            this.painting3.rotation.y = Math.PI / 2;
            this.painting3.position.set(-4.899, 3.5, 0);
        }
        if (this.painting4 === null) {
            this.painting4 = new MyPainting(
                this,
                1,
                1,
                0.1,
                "textures/milu.jpeg"
            );
            this.app.scene.add(this.painting4);
            this.painting4.rotation.y = Math.PI;
            this.painting4.position.set(2.5, 2.5, 4.899);
        }

        const carpetTexture = new THREE.TextureLoader().load(
            "textures/carpet.jpg"
        );
        carpetTexture.wrapS = THREE.RepeatWrapping;
        carpetTexture.wrapT = THREE.RepeatWrapping;
        carpetTexture.repeat.set(10, 10);

        let carpetMaterial = new THREE.MeshPhongMaterial({
            map: carpetTexture,
            color: "#274939",
            specular: "#000000",
            emissive: "#000000",
            shininess: 0,
        });

        // Create a Cube Mesh with basic material
        let carpet = new THREE.BoxGeometry(5, 0.025, 6);
        this.carpetMesh = new THREE.Mesh(carpet, carpetMaterial);
        this.carpetMesh.position.set(0, 0.0125, 0);
        this.app.scene.add(this.carpetMesh);

        // add a point light on top of the model
        //  const pointLight = new THREE.PointLight(0xffffff, 500, 0);
        //  pointLight.position.set(0, -20, 0); // (0, 20, 0)
        //  this.app.scene.add(pointLight);
        //
        //  // add a point light helper for the previous point light
        //  const sphereSize = 0.5;
        //  const pointLightHelper = new THREE.PointLightHelper(
        //      pointLight,
        //      sphereSize
        //  );
        //  this.app.scene.add(pointLightHelper);

        // add an ambient light

        // Guia 4.2

        const ambientLight = new THREE.AmbientLight(0xffffff);
        this.app.scene.add(ambientLight);

        //directionalLight.target = this.rubixMesh;
        const directionalLight = new THREE.DirectionalLight(0xe5a50a, 2);
        directionalLight.position.set(0, 10, 0);
        directionalLight.target.position.set(0, 0, 0);
        this.app.scene.add(directionalLight);
        this.app.scene.add(directionalLight.target);

        const dirLightHelper = new THREE.DirectionalLightHelper(
            directionalLight,
            2
        );
        this.app.scene.add(dirLightHelper);

        this.spotLight = new THREE.SpotLight(
            0xffffff,
            15,
            14,
            THREE.MathUtils.degToRad(20),
            0,
            0
        );
        this.spotLight.position.set(5, 10, 2);

        this.spotLight.target.position.set(1, 0, 1);
        this.app.scene.add(this.spotLight);
        this.app.scene.add(this.spotLight.target);

        this.spotLightHelper = new THREE.SpotLightHelper(this.spotLight);
        this.app.scene.add(this.spotLightHelper);

        this.spotLight2 = new THREE.SpotLight(
            0xffffff,
            10,
            10,
            THREE.MathUtils.degToRad(20),
            0.5,
            0
        );
        this.spotLight2.position.set(0, 8, 0);

        this.spotLight2.target = this.rubixMesh;
        this.app.scene.add(this.spotLight2);
        this.app.scene.add(this.spotLight2.target);

        this.spotLight2Helper = new THREE.SpotLightHelper(this.spotLight2);
        this.app.scene.add(this.spotLight2Helper);

        this.spotLight3 = new THREE.SpotLight(
            0xe5a50a,
            20,
            2,
            THREE.MathUtils.degToRad(50),
            0.2,
            0
        );
        let lampPos = this.lampObj.position;
        console.log(lampPos);
        this.spotLight3.position.set(lampPos.x, lampPos.y + 0.75, lampPos.z);

        this.spotLight3.target.position.set(
            lampPos.x,
            lampPos.y - 1,
            lampPos.z
        );
        this.app.scene.add(this.spotLight3);
        this.app.scene.add(this.spotLight3.target);

        this.spotLight3Helper = new THREE.SpotLightHelper(this.spotLight3);
        this.app.scene.add(this.spotLight3Helper);

        this.buildBox();

        // Create a Plane Mesh with basic material

        let plane = new THREE.PlaneGeometry(10, 10);
        this.planeMesh = new THREE.Mesh(plane, this.planeMaterial);
        this.planeMesh.rotation.x = -Math.PI / 2;
        this.planeMesh.position.y = -0;
        this.app.scene.add(this.planeMesh);

        // CREATE THE WALL
        /*
        this.planeMesh = new THREE.Mesh( plane, this.planeMaterial );
        this.planeMesh.rotation.x = -Math.PI / 2;
        this.planeMesh.position.y = -0;
        */
        this.wallMaterial = new THREE.MeshPhongMaterial({
            map: this.wallTexture,
            color: this.diffuseWallColor,
            side: THREE.DoubleSide,
            shininess: 0,
        });
        this.wallMaterial2 = new THREE.MeshPhongMaterial({
            map: this.wallTexture2,
            color: this.diffuseWallColor,
            side: THREE.DoubleSide,
            shininess: 0,
        });

        let wall = new THREE.PlaneGeometry(10, 10);

        // Front wall
        this.wallMesh = new THREE.Mesh(wall, this.wallMaterial);
        //this.wallMesh.rotation.x = -Math.PI / 2;
        this.wallMesh.position.y = 5;
        this.wallMesh.position.z = 5;
        this.app.scene.add(this.wallMesh);
        // Back wall
        this.wallMeshBack = new THREE.Mesh(wall, this.wallMaterial);
        this.wallMeshBack.position.y = 5;
        this.wallMeshBack.position.z = -5;
        this.app.scene.add(this.wallMeshBack);
        // Right wall

        const wallShape = new THREE.Shape();
        wallShape.moveTo(0, 0);
        wallShape.lineTo(10, 0);
        wallShape.lineTo(10, 10);
        wallShape.lineTo(0, 10);
        wallShape.lineTo(0, 0);

        // Buraco da janela (retângulo 4x2 no meio)
        const hole = new THREE.Path();
        hole.moveTo(2, 3);
        hole.lineTo(8, 3);
        hole.lineTo(8, 7);
        hole.lineTo(2, 7);
        hole.lineTo(2, 3);

        // Adiciona o buraco no shape
        wallShape.holes.push(hole);

        // Gera a geometria da parede com buraco
        const wallGeometry = new THREE.ShapeGeometry(wallShape);

        this.wallMeshRight = new THREE.Mesh(wallGeometry, this.wallMaterial2);
        this.wallMeshRight.rotation.y = Math.PI / 2;
        this.wallMeshRight.position.y = 0;
        this.wallMeshRight.position.x = 5;
        this.wallMeshRight.position.z = 5;
        this.app.scene.add(this.wallMeshRight);

        // Left wall
        this.wallMeshLeft = new THREE.Mesh(wall, this.wallMaterial);
        this.wallMeshLeft.rotation.y = -Math.PI / 2;
        this.wallMeshLeft.position.y = 5;
        this.wallMeshLeft.position.x = -5;
        this.app.scene.add(this.wallMeshLeft);

        // plane with paisagem landscape
        this.landscapeTex = new THREE.TextureLoader().load(
            "textures/landscape.png"
        );
        this.landscapeTex.wrapS = THREE.ClampToEdgeWrapping;
        this.landscapeTex.wrapT = THREE.ClampToEdgeWrapping;
        this.landscapeTex.repeat.set(1, 1);

        this.landscapeMaterial = new THREE.MeshBasicMaterial({
            map: this.landscapeTex,
            color: "#ffffff",
        });

        let landscape = new THREE.PlaneGeometry(100, 50);
        this.landscapeMesh = new THREE.Mesh(landscape, this.landscapeMaterial);
        this.landscapeMesh.rotation.y = -Math.PI / 2;
        this.landscapeMesh.position.set(20, 10, 0);
        this.app.scene.add(this.landscapeMesh);
    }

    /**
     * updates the diffuse plane color and the material
     * @param {THREE.Color} value
     */
    updateDiffusePlaneColor(value) {
        this.diffusePlaneColor = value;
        this.planeMaterial.color.set(this.diffusePlaneColor);
    }
    /**
     * updates the specular plane color and the material
     * @param {THREE.Color} value
     */
    updateSpecularPlaneColor(value) {
        this.specularPlaneColor = value;
        this.planeMaterial.specular.set(this.specularPlaneColor);
    }
    /**
     * updates the plane shininess and the material
     * @param {number} value
     */
    updatePlaneShininess(value) {
        this.planeShininess = value;
        this.planeMaterial.shininess = this.planeShininess;
    }

    /**
     * rebuilds the box mesh if required
     * this method is called from the gui interface
     */
    rebuildBox() {
        // remove boxMesh if exists
        if (this.boxMesh !== undefined && this.boxMesh !== null) {
            this.app.scene.remove(this.boxMesh);
        }
        this.buildBox();
        this.lastBoxEnabled = null;
    }

    /**
     * updates the box mesh if required
     * this method is called from the render method of the app
     * updates are trigered by boxEnabled property changes
     */
    updateBoxIfRequired() {
        if (this.boxEnabled !== this.lastBoxEnabled) {
            this.lastBoxEnabled = this.boxEnabled;
            if (this.boxEnabled) {
                this.app.scene.add(this.boxMesh);
            } else {
                this.app.scene.remove(this.boxMesh);
            }
        }
    }

    /**
     * updates the contents
     * this method is called from the render method of the app
     *
     */
    update() {
        // check if box mesh needs to be updated
        this.updateBoxIfRequired();

        // sets the box mesh position based on the displacement vector
        this.boxMesh.position.x = this.boxDisplacement.x;
        this.boxMesh.position.y = this.boxDisplacement.y;
        this.boxMesh.position.z = this.boxDisplacement.z;
    }
}

export { MyContents };
