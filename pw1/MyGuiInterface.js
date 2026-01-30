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
     * Initialize the gui interface
     */
    init() {
        // add a folder to the gui interface for the box
        const boxFolder = this.datgui.addFolder("Box");
        // note that we are using a property from the contents object
        boxFolder
            .add(this.contents, "boxMeshSize", 0, 10)
            .name("size")
            .onChange(() => {
                this.contents.rebuildBox();
            });
        boxFolder.add(this.contents, "boxEnabled", true).name("enabled");
        boxFolder.add(this.contents.boxDisplacement, "x", -5, 5);
        boxFolder.add(this.contents.boxDisplacement, "y", -5, 5);
        boxFolder.add(this.contents.boxDisplacement, "z", -5, 5);
        boxFolder.open();

        const data = {
            "diffuse color": this.contents.diffusePlaneColor,
            "specular color": this.contents.specularPlaneColor,
        };

        // adds a folder to the gui interface for the plane
        const planeFolder = this.datgui.addFolder("Plane");
        planeFolder.addColor(data, "diffuse color").onChange((value) => {
            this.contents.updateDiffusePlaneColor(value);
        });
        planeFolder.addColor(data, "specular color").onChange((value) => {
            this.contents.updateSpecularPlaneColor(value);
        });
        planeFolder
            .add(this.contents, "planeShininess", 0, 1000)
            .name("shininess")
            .onChange((value) => {
                this.contents.updatePlaneShininess(value);
            });
        planeFolder.open();

        // adds a folder to the gui interface for the camera
        const cameraFolder = this.datgui.addFolder("Camera");
        cameraFolder
            .add(this.app, "activeCameraName", [
                "Perspective",
                "Left",
                "Top",
                "Front",
                "Right",
                "Back",
            ])
            .name("active camera");
        // note that we are using a property from the app
        cameraFolder
            .add(this.app.activeCamera.position, "x", 0, 10)
            .name("x coord");
        cameraFolder.open();

        const textureFolder = this.datgui.addFolder("Texture");
        const params = { wrapMode: "ClampToEdge" };
        textureFolder
            .add(params, "wrapMode", ["ClampToEdge", "Repeat"])
            .name("Wrap Mode")
            .onChange((value) => {
                this.contents.updateWindowWrapMode(value);
            });

        const spotlightFolder = this.datgui.addFolder("Spotlight");

        if (this.contents.spotLight) {
            const light = this.contents.spotLight;

            // Cor
            const lightData = { color: light.color.getHex() };
            spotlightFolder
                .addColor(lightData, "color")
                .name("Color")
                .onChange((value) => {
                    light.color.set(value);
                    this.contents.spotLightHelper.update();
                });

            // Intensidade
            spotlightFolder
                .add(light, "intensity", 0, 30)
                .name("Intensity")
                .onChange(() => this.contents.spotLightHelper.update());

            // Distância
            spotlightFolder
                .add(light, "distance", 0, 50)
                .name("Distance")
                .onChange(() => this.contents.spotLightHelper.update());

            const toDegrees = (rad) => (rad * 180) / Math.PI;
            const angleData = { angleDeg: toDegrees(light.angle) };
            const toRadians = (deg) => (deg * Math.PI) / 180;
            spotlightFolder
                .add(angleData, "angleDeg", 0, 90)
                .name("Angle °")
                .onChange((value) => {
                    light.angle = toRadians(value);
                    this.contents.spotLightHelper.update();
                });

            // Penumbra
            spotlightFolder
                .add(light, "penumbra", 0, 1)
                .name("Penumbra")
                .onChange(() => this.contents.spotLightHelper.update());

            //  Decay
            spotlightFolder
                .add(light, "decay", 0, 2)
                .name("Decay")
                .onChange(() => this.contents.spotLightHelper.update());

            // Y Position da luz
            spotlightFolder
                .add(light.position, "y", 0, 10)
                .name("Light Y")
                .onChange(() => this.contents.spotLightHelper.update());

            // Y Position do Target
            spotlightFolder
                .add(light.target.position, "y", 0, 10)
                .name("Target Y")
                .onChange(() => {
                    light.target.updateMatrixWorld();
                    this.contents.spotLightHelper.update();
                });

            // Visibilidade
            spotlightFolder
                .add(light, "visible")
                .name("Visible")
                .onChange(() => this.contents.spotLightHelper.update());

            spotlightFolder.open();
        }
    }
}

export { MyGuiInterface };
