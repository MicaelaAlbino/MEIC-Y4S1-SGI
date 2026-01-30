import * as THREE from 'three';
import { MyApp } from './MyApp.js';

class Submarine extends THREE.Object3D{
    constructor(app){
        super();
        this.app = app;
        const bodyRadius = 5;
        const bodyHeight = 14;
        const bodyCapSegments = 10;
        const bodyRadSegments = 20;
        const bodyHeightSegments = 8;
        // vertex shader for the submarine shield
        const shieldVertexShader = `
            varying vec3 vNormal;

            void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
            `;
        // fragment shader for the submarine shield

        const shieldFragmentShader = `
            uniform vec3 glowColor;
            varying vec3 vNormal;
            void main() {
                float edge = 1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0));
                vec3 glow = glowColor * 0.4;
                gl_FragColor = vec4(glow, edge);
            }
            `;
        this.shieldMaterial = new THREE.ShaderMaterial({
            vertexShader: shieldVertexShader,
            fragmentShader: shieldFragmentShader,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            uniforms: {
                glowColor: { value: new THREE.Color(0x33ccff) },
            }
            });
        const bodyGeometry = new THREE.CapsuleGeometry(bodyRadius, bodyHeight, bodyCapSegments, bodyRadSegments, bodyHeightSegments);
        
        const hatchRadius = bodyRadius/3;
        const hatchHeight = bodyRadius*0.2;
        const hatchRadSegments = 10;
        const hatchGeometry = new THREE.CylinderGeometry(hatchRadius, hatchRadius, hatchHeight, hatchRadSegments);

        const periscopeRadius = bodyRadius * 0.2;
        const periscopeHeight = bodyRadius;
        const periscopeRadSegments = 6;

        const textureLoader = new THREE.TextureLoader();

        const diffuseMap = textureLoader.load('textures/metal.jpg');
        diffuseMap.wrapS = diffuseMap.wrapT = THREE.RepeatWrapping;
        diffuseMap.repeat.set(1, 1);
        diffuseMap.minFilter = THREE.LinearMipmapLinearFilter;

        const bumpMap = textureLoader.load('textures/metal.jpg');
        bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
        bumpMap.repeat.set(1, 1);

        const material = new THREE.MeshPhongMaterial({
        color: "#e6d70c", //ff9966
        //map: diffuseMap,
        bumpMap: bumpMap,
        bumpScale: 1,
        side: THREE.DoubleSide,
        specular: "#ffffff"
        });

        const body = new THREE.Mesh(bodyGeometry, material);
        const hatch = new THREE.Mesh(hatchGeometry, material);
        const periscope = this.createPeriscope(periscopeRadius, periscopeHeight, periscopeRadSegments, material);
        body.rotation.z = Math.PI / 2;
        hatch.position.set(0, bodyRadius + hatchHeight * 0.1, 0);
        periscope.position.set(bodyHeight * 0.5, bodyRadius + periscopeHeight * 0.3, 0);
        periscope.scale.set(0.8,0.8,0.8);
        this.add(body);
        this.add(hatch);
        this.add(periscope);
        
        body.castShadow = true;

        const videoSources = ['textures/john.mp4','textures/paul.mp4','textures/ringo.mp4','textures/george.mp4'];
        const windowRadius = bodyRadius * 0.4;
        const windowGeometry = new THREE.CircleGeometry(windowRadius, 32);

        for (let i = 0; i < 4; i++) {
            const video = document.createElement('video');
            video.src = videoSources[i];
            video.loop = true;
            video.muted = true;
            video.play();

            const videoTexture = new THREE.VideoTexture(video);
            videoTexture.minFilter = THREE.LinearFilter;
            videoTexture.magFilter = THREE.LinearFilter;
            videoTexture.format = THREE.RGBFormat;

            const videoMaterial = new THREE.MeshBasicMaterial({ map: videoTexture });


            const side = (i % 2 === 0) ? 1 : -1; // 1 = direita, -1 = esquerda
            const xOffset = (i < 2) ? bodyHeight * 0.25 : -bodyHeight * 0.25; // distribute along the body

            const windowMesh = new THREE.Mesh(windowGeometry, videoMaterial);

            // Position
            windowMesh.position.set(xOffset, 0, side * bodyRadius);

            // Rotate the windows to get them in the correct position
            windowMesh.rotation.y = (side === 1) ? 0 : Math.PI;
            this.add(windowMesh);

            const connectorHeight = 0.5;
            const connectorRadius = windowRadius;
            const connectorGeometry = new THREE.CylinderGeometry(connectorRadius, connectorRadius, connectorHeight, 16);
            const connectorMaterial = new THREE.MeshPhongMaterial({ color: "#e6d70c" });
            const connectorMesh = new THREE.Mesh(connectorGeometry, connectorMaterial);

            // Position between window and sub body
            if (side === 1){
                connectorMesh.position.set(xOffset, 0, (side * bodyRadius) - connectorHeight/2 - 0.01);
            }
            else{
                connectorMesh.position.set(xOffset, 0, (side * bodyRadius) + connectorHeight/2 + 0.01);
            }
            connectorMesh.rotation.x = Math.PI / 2;
            this.add(connectorMesh);

        }
        const shieldBodyGeometry = new THREE.CapsuleGeometry(
            bodyRadius * 1.3,
            bodyHeight * 1.05,
            bodyCapSegments,
            bodyRadSegments,
            bodyHeightSegments
            );

        const shieldBody = new THREE.Mesh(
        shieldBodyGeometry,
        this.shieldMaterial
        );
        shieldBody.userData.ignoreRaycast = true;
        shieldBody.rotation.z = Math.PI / 2;
        const shieldPeriscopeGeometry = new THREE.CylinderGeometry(
            periscopeRadius * 2.5,
            periscopeRadius * 2.5,
            periscopeHeight * 1.5,
            12
            );

        const shieldPeriscope = new THREE.Mesh(
            shieldPeriscopeGeometry,
            this.shieldMaterial
            );

        shieldPeriscope.position.set(
            bodyHeight * 0.5,
            bodyRadius + periscopeHeight * 0.3,
            0
            );
        this.shieldGroup = new THREE.Group();
        this.shieldGroup.add(shieldBody);
        this.shieldGroup.add(shieldPeriscope);

        this.shieldGroup.visible = false; // starts turned off
        this.add(this.shieldGroup);

        // Movement
        this.forwardSpeed = 0;
        this.verticalSpeed = 0;
        this.rotationSpeed = 0;
        this.verticalRotationSpeed = 0;

        this.maxSpeed = 2.0;
        this.maxVerticalSpeed = 1.0;
        this.turnSpeed = THREE.MathUtils.degToRad(60); // 60deg per second
    }

    update(delta) {
        // Rotate based on rotationSpeed ( Y AXIS)
        this.rotation.y += this.rotationSpeed * delta;
        // Rotate based on rotationSpeed ( Z AXIS)
        this.rotation.z += this.verticalRotationSpeed * delta;

        // Move forward based on facing direction
        const forward = new THREE.Vector3(1, 0, 0);
        forward.applyQuaternion(this.quaternion); 
        this.position.addScaledVector(forward, this.forwardSpeed * delta);

        // Move vertically
        // const upwards = new THREE.Vector3(1,0,0);
        // upwards.applyQuaternion(this.quaternion);
        // this.position.addScaledVector(upwards, this.verticalSpeed * delta);
        this.position.y += this.verticalSpeed * delta;
    }

    createPeriscope(periscopeRadius, periscopeHeight, periscopeRadSegments, material  ){
        // Create Group
        const periscopeGroup = new THREE.Group();
        periscopeGroup.name = "Periscope";

        const periscopeConnWidth = periscopeRadius*1.2;
        const periscopeArmRadius = periscopeRadius * 0.8;

        const periscopeBodyGeometry = new THREE.CylinderGeometry(periscopeRadius, periscopeRadius, periscopeHeight, periscopeRadSegments);        
        const periscopeArmGeometry = new THREE.CylinderGeometry(periscopeArmRadius * 1.2, periscopeArmRadius, periscopeHeight*0.7, periscopeRadSegments);
        const periscopeConnectorGeometry = new THREE.SphereGeometry(periscopeConnWidth, 14, 7);
        const periscopeBody = new THREE.Mesh(periscopeBodyGeometry, material);
        const periscopeArm = new THREE.Mesh(periscopeArmGeometry, material);
        const periscopeConnector = new THREE.Mesh(periscopeConnectorGeometry, material);

        periscopeArm.rotation.z = -Math.PI / 2;
        periscopeArm.position.set(periscopeConnWidth*(0.5 + 0.4), periscopeHeight/2 - periscopeRadius*0.3, 0);
        periscopeConnector.position.set(0,periscopeHeight*(0.5), 0);
        
        periscopeGroup.add(periscopeBody);
        periscopeGroup.add(periscopeArm);
        periscopeGroup.add(periscopeConnector);

        return periscopeGroup;
    }
}

export {Submarine};