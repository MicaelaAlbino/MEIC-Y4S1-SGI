import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { MyApp } from "./MyApp.js";
import { MyContents } from "./MyContents.js";

/**
    This class customizes the gui interface for the app
*/
class MyGuiInterface {
    /**
     *
     * @param {MyApp} app The application object
     */
    constructor(app) {
        this.app = app;
        this.datgui = new GUI();
        this.contents = null;
    }

    /**
     * Set the contents object
     * @param {MyContents} contents the contents objects
     */
    setContents(contents) {
        this.contents = contents;
    }

    /**
     * Set the contents object
     * @param {Boolean} flag toggle wireframe
     */
    setWireframe(flag) {
        this.app.scene.traverse((obj) => {
            if (obj.isMesh && obj.material) {
                const materials = Array.isArray(obj.material)
                    ? obj.material
                    : [obj.material];
                materials.forEach((mat) => {
                    if ("wireframe" in mat) mat.wireframe = flag;
                    mat.needsUpdate = true;
                });
            }
        });
    }

    /**
     * Set the contents object
     * @param {Boolean} flag toggle wireframe
     */
    setSelectionMode(flag) {
        this.app.selectionEnabled = flag;
    }
    updateBubbleLODState(state) {
        this.bubbleParams.bubbleLODState = state;// when lodstate of bubble emitter changes, the GUI label should change to that value
    }
    /**
     * Initialize the gui interface
     */
    init() {
        const cameraFolder = this.datgui.addFolder("Camera");
        cameraFolder
            .add(this.app, "activeCameraName", [
                "Free-fly",
                "Underwater",
                "Fixed",
                "Submarine",
            ])
            .name("active camera")
            .onChange((name) => this.app.switchCamera(name));
        cameraFolder.open();

        const dofFolder = this.datgui.addFolder("Depth of Field");

        dofFolder.add(this.app.dofParams, "aperture",  0, 10, 0.1)
            .name("Aperture")
            .onChange((v) => {
                if (this.app.dofParams) {
                    this.app.dofParams.aperture = v;
                    this.app.updateDepthOfField();
                }
            });

        dofFolder.add(this.app.dofParams, "focus", 10.0, 3000.0, 10)
            .name("Focus")
            .onChange((v) => 
                {
                if (this.app.dofParams) {
                    this.app.dofParams.focus = v;
                    this.app.updateDepthOfField();
                }
            });
        dofFolder.add(this.app.dofParams, "maxblur",  0.0, 0.01, 0.001)
            .name("Max Blur")
            .onChange((v) => 
                {
                if (this.app.dofParams) {
                    this.app.dofParams.maxblur = v;
                    this.app.updateDepthOfField();
                }
            });
        dofFolder.open();

        const shaderFolder = this.datgui.addFolder("Shaders");
        const shieldParams = { shieldActive: false };

        shaderFolder
        .add(shieldParams, "shieldActive")
        .name("Submarine Shield")
        .onChange((v) => {
            if (this.contents && this.contents.submarine) {
                this.contents.submarine.shieldGroup.visible = v; // change the visible parameter
            }
        });
        shaderFolder.addColor({ shieldColor: '#33ccff' }, 'shieldColor')
        .name('Shield Color')
        .onChange((v) => {
            if (this.contents && this.contents.submarine) {
                this.contents.submarine.shieldMaterial.uniforms.glowColor.value.set(v); // change the color parameter
            }
        });

        const params = { wireframe: false };

        this.datgui
            .add(params, "wireframe")
            .name("Wireframe")
            .onChange((v) => {
                this.setWireframe(v);
            });
        // add controls to the flocking parameters
        const flockingFolder = this.datgui.addFolder("Flocking");
        flockingFolder.add(this.contents.boidParams, 'maxSpeed', 0.01, 1.0, 0.01).name('Max Speed');
        flockingFolder.add(this.contents.boidParams, 'maxForce', 0.001, 0.2, 0.001).name('Max Force');
        flockingFolder.add(this.contents.boidParams, 'neighborRadius', 0.5, 10.0, 0.1).name('Neighbor Radius');
        flockingFolder.add(this.contents.boidParams, 'separationRadius', 0.1, 5.0, 0.1).name('Separation Radius');
        flockingFolder.add(this.contents.boidParams, 'bounds', 5, 30, 0.1).name('Bounds');
        flockingFolder.add(this.contents.boidParams, "numBoids", 10, 50, 1).name("Fish Number");
        
        flockingFolder.open();

        const selectionParams = {selectionEnabled: true}
        this.datgui
            .add(selectionParams, "selectionEnabled")
            .name("Selection Mode")
            .onChange((v) => {
                this.setSelectionMode(v)
            });
        
            const debugParams = {
                showHelpers: false
            };

            this.datgui
                .add(debugParams, 'showHelpers')
                .name('Show Helpers')
                .onChange((v) => {
                    if (this.contents && this.contents.helpersGroup) {
                        this.contents.helpersGroup.visible = v;
                    }
                });
                
        // --- Submarine Front Light GUI ---
        const lightFolder = this.datgui.addFolder('Submarine Front Light');

        // Safety check (prevents crashes if light isn't ready yet)
        if (this.contents && this.contents.subSpotLight) {

            const lightParams = {
                color: '#' + this.contents.subSpotLight.color.getHexString()
            };

            // Color control
            lightFolder
                .addColor(lightParams, 'color')
                .name('Color')
                .onChange((value) => {
                    this.contents.subSpotLight.color.set(value);
                });

            // Intensity (attenuation strength)
            lightFolder
                .add(this.contents.subSpotLight, 'intensity', 0, 150, 1)
                .name('Intensity');
            
                lightFolder.add(this.contents, 'warningFlashFrequency', 0, 5, 0.1)
                .name('Warning Flash (Hz)');

            lightFolder.open();
        };

        const bubbleFolder = this.datgui.addFolder('Bubbles');

        this.bubbleParams = {
            bubbleLODState: "OFF"
        };

        bubbleFolder.add(this.bubbleParams, "bubbleLODState").name("Bubble LOD State").listen();
            }
}

export { MyGuiInterface };
