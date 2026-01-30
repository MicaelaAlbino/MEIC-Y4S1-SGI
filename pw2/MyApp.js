import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { MyContents } from "./MyContents.js";
import { MyGuiInterface } from "./MyGuiInterface.js";
import Stats from "three/addons/libs/stats.module.js";
import { FlyControls } from "../lib/jsm/controls/FlyControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

import { CoordinatesShader } from "../lib/jsm/shaders/CoordinatesShader.js";
import { ColorTintShader } from "../lib/jsm/shaders/ColorTintShader.js";
import { LensDirtShader } from "../lib/jsm/shaders/LensDirtShader.js";
import { CrosshairShader } from "../lib/jsm/shaders/CrosshairShader.js";
import { CircularClipShader } from "../lib/jsm/shaders/CircularClipShader.js";
/**
 * This class contains the application object
 */
class MyApp {
    /**
     * the constructor
     */
    constructor() {
        this.scene = null;
        this.stats = null;

        // camera related attributes
        this.activeCamera = null;
        this.activeCameraName = null;
        this.lastCameraName = null;
        this.cameras = {};
        this.frustumSize = 20;

        // other attributes
        this.renderer = null;
        this.controls = null;
        this.gui = null;
        this.axis = null;
        this.contents = null;
        this.composer = null;
        this.bokehPass = null;
        this.tintPass = null;
        this.dirtPass = null;
        this.crosshairPass = null;
        this.circlePass = null;
        this.coordsPass = null;
        this.createCameras();
        this.activeCamera = this.perspectiveCamera;
        this.activeCameraName = "Fixed";

        this.dofParams = {
            focus: 500.0,
            aperture: 5.0,
            maxblur: 0.01
        };
    }
    /**
     * initializes the application
     */
    init() {
        // Create an empty scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x101010);

        this.stats = new Stats();
        this.stats.showPanel(1);
        document.body.appendChild(this.stats.dom);

        this.initCameras();
        this.setActiveCamera("Fixed");

        // Create a renderer with Antialiasing
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setClearColor("#000000");
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // default THREE.PCFShadowMap
        this.renderer.outputColorSpace = THREE.SRGBColorSpace; // SRGBColorSpace is the default color space
        document.getElementById("canvas").appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();

        // this.createCameras();
        // this.activeCamera = this.perspectiveCamera;
        // this.activeCameraName = "Fixed";
        // this.controls = new FlyControls(...);

        this.switchCamera("Fixed");

        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.activeCamera));

        window.addEventListener("resize", this.onResize.bind(this), false);

        const loader = new THREE.TextureLoader();
        this.dirtTexture = loader.load("textures/dirt.png");
        this.crossHairTexture = loader.load("textures/crosshair.png");
    }
    createCameras() {
        const aspect = window.innerWidth / window.innerHeight;

        this.perspectiveCamera = new THREE.PerspectiveCamera(
            75,
            aspect,
            0.1,
            1000
        );
        this.perspectiveCamera.position.set(5, 5, 10);
        this.perspectiveCamera.lookAt(0, 0, 0);

        this.underwaterCamera = new THREE.PerspectiveCamera(
            75,
            aspect,
            0.1,
            1000
        );
        this.underwaterCamera.position.set(0, 1, 5);
        this.underwaterCamera.lookAt(0, 0, 0);

        this.fixedCamera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
        this.fixedCamera.position.set(15, 10, 15);
        this.fixedCamera.lookAt(0, 0, 0);

        this.submarineCamera = new THREE.PerspectiveCamera(
            75,
            aspect,
            0.1,
            1000
        );
        this.submarineCamera.position.set(0, 0, 0);
        this.submarineCamera.lookAt(0, 0, 0);

        this.cameras["Free-fly"] = this.perspectiveCamera;
        this.cameras["Underwater"] = this.underwaterCamera;
        this.cameras["Fixed"] = this.fixedCamera;
        this.cameras["Submarine"] = this.submarineCamera;
    }

    setupShaders(){
        if (this.tintPass === null) {
            // Color tint
            this.tintPass = new ShaderPass(ColorTintShader);
            this.composer.addPass(this.tintPass);
        }

        if (this.dirtPass === null) {
            // // Lens dirt
            this.dirtPass = new ShaderPass(LensDirtShader);
            this.dirtPass.uniforms.dirtTexture.value = this.dirtTexture;
            this.composer.addPass(this.dirtPass);
        
        }

        if (this.crosshairPass === null) {
            // Crosshair
            this.crosshairPass = new ShaderPass(CrosshairShader);
            this.crosshairPass.uniforms.crosshair.value = this.crossHairTexture;
            this.composer.addPass(this.crosshairPass);
        }

        if (this.circlePass === null) {
            // Circle
            this.circlePass = new ShaderPass(CircularClipShader);
            this.composer.addPass(this.circlePass);
        }
        if (this.coordsPass === null) {
            this.coordsPass = new ShaderPass(CoordinatesShader);
            this.coordsPass.uniforms.digitsTex.value = new THREE.TextureLoader().load("textures/digits.png");
            this.composer.addPass(this.coordsPass);
        }

    }

    updateRenderTarget() {
        this.composer.passes.forEach(p => p.renderToScreen = false);

        const lastPass = this.composer.passes[this.composer.passes.length - 1];
        if (lastPass) {
            lastPass.renderToScreen = true;
        }
    }

    discardShaders(){
        if (this.composer) {
            // Color tint
            if (this.tintPass) {
                this.composer.removePass(this.tintPass); 
                this.tintPass.dispose();
            }

            // Lens dirt
            if (this.dirtPass) {
                this.composer.removePass(this.dirtPass); 
                this.dirtPass.dispose();
            }
            // Crosshair
            if (this.crosshairPass) {
                this.composer.removePass(this.crosshairPass); 
                this.crosshairPass.dispose();
            }

            // Cirle
            if (this.circlePass) {
                this.composer.removePass(this.circlePass); 
                this.circlePass.dispose();
            }
            this.updateRenderTarget();
            

        }

    }

    setupDepthOfField() {
        if (this.bokehPass) {
            this.composer.removePass(this.bokehPass);
            this.bokehPass = null;
        }

        this.bokehPass = new BokehPass(this.scene, this.activeCamera, {
            focus: this.dofParams.focus,
            aperture: this.dofParams.aperture,
            maxblur: this.dofParams.maxblur
        });

        this.composer.addPass(this.bokehPass);
    }
    
    updateDepthOfField() {
    if (!this.bokehPass) return;

    this.bokehPass.uniforms.focus.value = this.dofParams.focus;
    this.bokehPass.uniforms.aperture.value = this.dofParams.aperture;
    this.bokehPass.uniforms.maxblur.value = this.dofParams.maxblur;
}

    switchCamera(name) {
        this.activeCameraName = name;
        this.activeCamera = this.cameras[name];

        if (this.controls && this.controls.dispose) {
            this.controls.dispose();
        }
        this.controls = null;

            if (name === "Free-fly") {
                this.controls = new FlyControls(
                    this.activeCamera,
                    this.renderer.domElement
                );

                // Disable keyboard movement
                this.controls.movementSpeed = 0;

                // Keep mouse look working
                this.controls.rollSpeed = 1;
                this.controls.lookSpeed = 0.3;
                this.controls.dragToLook = true;
                this.controls.autoForward = false;

                this.controls.domElement = this.renderer.domElement;
            }
            else {
            this.controls = new OrbitControls(
                this.activeCamera,
                this.renderer.domElement
            );
            this.controls.target.set(0, 0, 0);
            this.controls.update();
        }

        this.lastCameraName = null;
        // Update composer render pass camera
        if (this.composer){
            this.composer.passes[0].camera = this.activeCamera;
        }
        if (name === "Submarine"){
            this.setupDepthOfField();
            this.setupShaders();
        }
        else {
            this.discardShaders();
            // Enable DoF ONLY for Free-fly camera
            if (name === "Free-fly" ) {
                this.setupDepthOfField();
            }
            else if (this.bokehPass && this.composer) {
                this.composer.removePass(this.bokehPass);
                this.bokehPass = null;
            }
        }
    }

    /**
     * initializes all the cameras
     */
    initCameras() {
        const aspect = window.innerWidth / window.innerHeight;

        // Create a basic perspective camera
        const perspective1 = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
        perspective1.position.set(10, 10, 3);
        perspective1.lookAt(0, 0, 0);

        this.cameras["Perspective"] = perspective1;

        // defines the frustum size for the orthographic cameras
        const left = (-this.frustumSize / 2) * aspect;
        const right = (this.frustumSize / 2) * aspect;
        const top = this.frustumSize / 2;
        const bottom = -this.frustumSize / 2;
        const near = -this.frustumSize / 2;
        const far = this.frustumSize;

        // create a left view orthographic camera
        const orthoLeft = new THREE.OrthographicCamera(
            left,
            right,
            top,
            bottom,
            near,
            far
        );
        orthoLeft.up = new THREE.Vector3(0, 1, 0);
        orthoLeft.position.set(-this.frustumSize / 4, 0, 0);
        orthoLeft.lookAt(new THREE.Vector3(0, 0, 0));
        this.cameras["Left"] = orthoLeft;

        // create a top view orthographic camera
        const orthoTop = new THREE.OrthographicCamera(
            left,
            right,
            top,
            bottom,
            near,
            far
        );
        orthoTop.up = new THREE.Vector3(0, 0, 1);
        orthoTop.position.set(0, this.frustumSize / 4, 0);
        orthoTop.lookAt(new THREE.Vector3(0, 0, 0));
        this.cameras["Top"] = orthoTop;

        // create a front view orthographic camera
        const orthoFront = new THREE.OrthographicCamera(
            left,
            right,
            top,
            bottom,
            near,
            far
        );
        orthoFront.up = new THREE.Vector3(0, 1, 0);
        orthoFront.position.set(0, 0, this.frustumSize / 4);
        orthoFront.lookAt(new THREE.Vector3(0, 0, 0));
        this.cameras["Front"] = orthoFront;
    }

    /**
     * sets the active camera by name
     * @param {String} cameraName
     */
    setActiveCamera(cameraName) {
        this.activeCameraName = cameraName;
        this.activeCamera = this.cameras[this.activeCameraName];
    }

    /**
     * updates the active camera if required
     * this function is called in the render loop
     * when the active camera name changes
     * it updates the active camera and the controls
     */
    updateCameraIfRequired() {
        if (this.lastCameraName !== this.activeCameraName) {
            this.lastCameraName = this.activeCameraName;
            this.activeCamera = this.cameras[this.activeCameraName];
            document.getElementById("camera").innerHTML = this.activeCameraName;
            this.onResize();
        }
    }

    /**
     * the window resize handler
     */
    onResize() {
        if (this.activeCamera !== undefined && this.activeCamera !== null) {
            this.activeCamera.aspect = window.innerWidth / window.innerHeight;
            this.activeCamera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.composer.setSize(window.innerWidth, window.innerHeight);
        }
    }
    /**
     *
     * @param {MyContents} contents the contents object
     */
    setContents(contents) {
        this.contents = contents;
    }

    /**
     * @param {MyGuiInterface} contents the gui interface object
     */
    setGui(gui) {
        this.gui = gui;
    }
    buildCoordText(pos) {
        return `X ${pos.x.toFixed(1)} Y ${pos.y.toFixed(1)} Z ${pos.z.toFixed(1)}`;
        }
    charToIndex(c) {
        if (c >= '1' && c <= '9') {
            return c.charCodeAt(0) - '1'.charCodeAt(0);
        }

        if (c === '0') return 9.0;
        if (c === '-') return 10.0;
        if (c === '.') return 11.0;
        if (c === 'X') return 12.0;
        if (c === 'Y') return 13.0;
        if (c === 'Z') return 14.0;

        return -1; // space
    }
    /**
     * the main render function. Called in a requestAnimationFrame loop
     */
    render() {
        this.stats.begin();

        this.updateCameraIfRequired();

        const delta = this.clock.getDelta();

        if (this.controls && this.activeCameraName === "Free-fly") {
            this.controls.update(delta);

            // Limit Y position to prevent going underground
            if (this.activeCamera.position.y < 1) {
                this.activeCamera.position.y = 1;
            }
        } else if (this.controls && this.controls.update) {
            this.controls.update();
        }

        if (this.activeCamera) {
            this.activeCamera.updateMatrixWorld();
        }

        if (this.contents) {
            this.contents.update(delta);
        }
        if (this.gui && this.contents?.bubbleEmitter) {
            this.gui.updateBubbleLODState(this.contents.bubbleEmitter.lodState);
        }
        if (this.coordsPass && this.contents?.submarine) {
            const p = this.contents.submarine.position;
            const text = this.buildCoordText(p);
            const len = Math.min(text.length, 32);

            for (let i = 0; i < 32; i++) {
                const idx = i < len ? this.charToIndex(text[i]) : -1;
                this.coordsPass.uniforms[`text${i}`].value = idx;
            }

            this.coordsPass.uniforms.textLength.value = len;
        }
        // Render the scene
        if (this.renderer && this.activeCamera && this.scene && this.composer) {
            this.composer.render();
            //this.renderer.render(this.scene, this.activeCamera);
        }

        requestAnimationFrame(this.render.bind(this));
        this.stats.end();
    }
}

export { MyApp };
