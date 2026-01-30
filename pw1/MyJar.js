import * as THREE from "three";
import { MyApp } from "./MyApp.js";

/**
 * Cylindrical water pitcher.
 */
class MyJar extends THREE.Object3D {
    constructor(app, radius = 0.4, height = 1.0) {
        super();
        this.app = app;
        this.type = "Group";

        const glassMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            reflectivity: 0.9,
            refractionRatio: 0.98,
            shininess: 150,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide,
            specular: 0xaaaaaa,
        });

        const bodyGeometry = new THREE.CylinderGeometry(
            radius,
            radius,
            height,
            48,
            1,
            true // openEnded: true → topo aberto
        );
        const body = new THREE.Mesh(bodyGeometry, glassMaterial);
        body.position.y = height / 2;
        this.add(body);

        const baseGeometry = new THREE.CylinderGeometry(
            radius * 0.98,
            radius,
            0.05,
            48
        );
        const base = new THREE.Mesh(baseGeometry, glassMaterial);
        base.position.y = 0.025;
        this.add(base);

        const handleGeometry = new THREE.TorusGeometry(
            radius * 0.65,
            0.05,
            16,
            100,
            Math.PI
        );
        const handle = new THREE.Mesh(handleGeometry, glassMaterial);
        handle.rotation.z = Math.PI / 2;
        handle.position.set(-radius * 0.8, height / 2, 0);
        this.add(handle);

        ///WATER
        const waterHeight = height * 0.6;
        const waterGeometry = new THREE.CylinderGeometry(
            radius * 0.95,
            radius * 0.95,
            waterHeight,
            48
        );
        const waterMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xb8e0ff,
            metalness: 0,
            roughness: 0.05,
            transmission: 0.8,
            transparent: true,
            opacity: 0.75,
            ior: 1.333,
            clearcoat: 0.1,
        });

        const water = new THREE.Mesh(waterGeometry, waterMaterial);
        water.position.y = waterHeight / 2 + 0.05;
        this.add(water);

        this.rotation.y = Math.PI / 6;
        this.position.set(0, 0, 0);
    }
}

MyJar.prototype.isGroup = true;

export { MyJar };
