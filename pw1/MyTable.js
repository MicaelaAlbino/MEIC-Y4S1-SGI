import * as THREE from "three";
import { MyApp } from "./MyApp.js";

/**
 * This class contains a 3D  table  representation (tabletop + 4 legs)
 */
class MyTable extends THREE.Object3D {
    /**
     *
     * @param {MyApp} app
     * @param {number} lengthT
     * @param {number} widthT
     * @param {number} heightT
     * @param {number} radiusL
     * @param {number} heightL
     */
    constructor(app, lengthT, widthT, heightT, radiusL, heightL) {
        super();
        this.app = app;
        this.type = "Group";

        // Top (parallelepiped)
        const tabletopGeo = new THREE.BoxGeometry(lengthT, heightT, widthT);

        const textureLoader = new THREE.TextureLoader();

        const woodTexture = textureLoader.load("./textures/woodTableTop.png");
        const woodNormal = textureLoader.load("./textures/woodTableTop2.png");

        // Ajustar repetição
        woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
        woodTexture.repeat.set(2, 2);

        woodNormal.wrapS = woodNormal.wrapT = THREE.RepeatWrapping;
        woodNormal.repeat.set(2, 2);

        const tabletopMat = new THREE.MeshPhongMaterial({
            map: woodTexture,
            normalMap: woodNormal,
            color: 0xffffff,
            specular: 0x222222,
            shininess: 70,
        });

        const tabletop = new THREE.Mesh(tabletopGeo, tabletopMat);

        tabletop.position.set(0, heightL + heightT / 2, 0);
        this.add(tabletop);

        // Legs (cylinders)

        const legGeo = new THREE.CylinderGeometry(
            radiusL,
            radiusL,
            heightL,
            20
        );
        const legMat = new THREE.MeshStandardMaterial({
            color: 0xaaaaaa,
            metalness: 0.75,
            roughness: 0.25,
        });

        // PARA CENTRAR

        const x = lengthT / 2 - radiusL;
        const z = widthT / 2 - radiusL;
        const y = heightL / 2;

        const positions = [
            [x, y, -z],
            [-x, y, -z],
            [x, y, z],
            [-x, y, z], 
        ];

        for (let p of positions) {
            const leg = new THREE.Mesh(legGeo, legMat);
            leg.position.set(p[0], p[1], p[2]);
            this.add(leg);
        }
    }
}

MyTable.prototype.isGroup = true;

export { MyTable };
