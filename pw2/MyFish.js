import * as THREE from "three";

class MyFish extends THREE.Object3D {
    constructor(
        app,
        size,
        length,
        finLength,
        color,
        lodDistances = [15, 40, 80]
    ) {
        super();
        this.app = app;
        let bones = [];

        const upperArm = new THREE.Bone();
        const forearm = new THREE.Bone();
        const hand = new THREE.Bone();


        this.upperArm = upperArm;
        this.forearm = forearm;
        this.hand = hand;

        upperArm.add(forearm);
        forearm.add(hand);
        bones = [upperArm, forearm, hand];
        this.bones = bones
        upperArm.position.z = 0.5 * length
        forearm.position.z = -1*length;
        hand.position.z = -1.5 *length ;
        
        const colour = new THREE.Color(color);
        const white = new THREE.Color(0xffffff);
        const finColor = new THREE.Color().lerpColors(colour, white, 0.3);

        const loader = new THREE.TextureLoader();

        const fish_texture  = loader.load("textures/fish_texture.jpg");

        fish_texture.wrapS = THREE.RepeatWrapping;
        fish_texture.wrapT = THREE.RepeatWrapping;
        fish_texture.repeat.set(2,2);


        this.fishTex = fish_texture;

        const fishMaterial = new THREE.MeshPhongMaterial({
            shininess: 80,
            color: finColor,
            map: this.fishTex,
        });
        //fishMaterial.vertexColors = false;
        const finMaterial = new THREE.MeshPhongMaterial({
            shininess: 80,
            color: finColor,
        });

        const highGeom = new THREE.BufferGeometry();
        const vertices = new Float32Array([
            //head
            -1.0, 0.0, 0.0,
            0.0, -1.0, 0.0,
            1.0, 0.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 0.0, 0.5,
            //body
            0.0, 0.0, -2.0,
            0.0, 0.0, -2.0,
            //fins
            0.0, 0.0, -2.5,
            0.0, 1.0, -3.0,
            0.0, -1.0, -3.0,
        ]);
        const indices = [
            0, 1, 2, 2, 3, 0, 0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4, 4, 1, 0, 4, 2,
            1, 4, 3, 2, 4, 0, 3, 0, 1, 5, 1, 2, 5, 2, 3, 5, 3, 0, 5, 5, 1, 0, 5,
            2, 1, 5, 3, 2, 5, 0, 3, 6, 7, 8, 8, 7, 6, 6, 7, 9, 9, 7 ,6 
        ];
        highGeom.setIndex(indices);
        highGeom.setAttribute(
            "position",
            new THREE.BufferAttribute(vertices, 3)
        );
        const uv = [];

        let minX = Infinity, maxX = -Infinity;
        let minZ = Infinity, maxZ = -Infinity;
        const positionAttr = highGeom.attributes.position;

        
        for (let i = 0; i < positionAttr.count; i++) {

            if (i === 6 || i === 7 || i === 8 || i === 9) continue; // ignore trail vertices

            const x = positionAttr.getX(i);
            const z = positionAttr.getZ(i);

            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
        }

        // create UVs
        for (let i = 0; i < positionAttr.count; i++) {

            if (i === 6 || i === 7 || i === 8 || i === 9) {
                // tail has fixed values
                uv.push(0.5, 0.5);
                continue;
            }

            const x = positionAttr.getX(i);
            const z = positionAttr.getZ(i);

            const u = (x - minX) / (maxX - minX);
            const v = (z - minZ) / (maxZ - minZ);

            uv.push(u, v);
        }

        highGeom.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));

        highGeom.scale(size, size, length);
        const position = highGeom.attributes.position;
        const skinIndices = [];
        const skinWeights = [];
        
        for (let i = 0; i < position.count; i++) {
            const vertex = new THREE.Vector3().fromBufferAttribute(position, i);
            const z = vertex.z;
            let w0 = 0, w1 = 0, w2 = 0;
            if (z > -0.25) {
                w0 = 1.0;
            } 
            else if (z > -1.5) {
                w0 = (z + 1.5) / ( -0.25 + 1.5 );
                w1 = 1.0 - w0;
            } 
            else {
                w1 = (-2 + 1.5 - z) / (-2 + 1.5 - (-1.5));
                w2 = 1.0 - w1;
            }
            const sum = w0 + w1 + w2;
            w0 /= sum;
            w1 /= sum;
            w2 /= sum;
            skinIndices.push(0, 1, 2, 0);
            skinWeights.push(w0, w1, w2, 0);
            }
        highGeom.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
        highGeom.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));
        highGeom.computeVertexNormals();
        const skinnedMesh = new THREE.SkinnedMesh(highGeom, fishMaterial);
        const skeleton = new THREE.Skeleton(bones);

        skinnedMesh.add(skeleton.bones[0]); // Add the root bone to the mesh
        
        skinnedMesh.bind(skeleton); // Bind the skeleton to the mesh
        
        skinnedMesh.updateMatrixWorld(true);

        const highGroup = new THREE.Group();
        const dorsal_fin = new THREE.BufferGeometry();
        const fin_vertices = new Float32Array([
        0.0,  1.0, 0.0,
        0.0, 0.7, -0.2,
        0, 0.6, -1.5,
        ]);

        const fin_indices = [
        0, 1, 2,
        2, 1, 0

        ];

        const belly__fin = new THREE.BufferGeometry();
        const belly__fin_vertices = new Float32Array([
        1.0,  0.0, 0.0, // 1 - 0
        -1.0, 0.0, 0.0, // 2 - 1
        0.5, -0.5, 0.0, // 1 - 2
        -0.5, -0.5, 0.0, // 2 - 3
        1.0, 0.0, -finLength, // 1 - 4
        -1.0, 0.0, -finLength, // 2 - 5
        ]);

        const belly__fin_indices = [
        0, 2, 4,
        4, 2, 0,
        5, 1, 3,
        3, 1, 5

        ];

        belly__fin.setIndex( belly__fin_indices );
        belly__fin.setAttribute( 'position', new THREE.BufferAttribute( belly__fin_vertices, 3 ) );
        belly__fin.scale(size,size,length)
        
        dorsal_fin.setIndex( fin_indices );
        dorsal_fin.setAttribute( 'position', new THREE.BufferAttribute( fin_vertices, 3 ) );
        dorsal_fin.scale(size,size,length)

        const dorsal_mesh = new THREE.Mesh(dorsal_fin, finMaterial);
        const belly__finMesh = new THREE.Mesh(belly__fin, finMaterial);

        highGroup.add(dorsal_mesh);
        highGroup.add(belly__finMesh);
        highGroup.add(skinnedMesh);
        const midGroup = new THREE.Group();

        // Corpo principal (ligeiramente simplificado)
        const midBodyGeom = new THREE.BoxGeometry(
            1.6 * size,
            0.9 * size,
            2.8 * length
        );
        midBodyGeom.translate(0, 0, -0.8 * length);
        const midBodyMesh = new THREE.Mesh(midBodyGeom, fishMaterial);

        // Cauda simples
        const midTailGeom = new THREE.BoxGeometry(
            0.9 * size,
            0.7 * size,
            1.2 * length
        );
        midTailGeom.translate(0, 0, -2.4 * length);
        const midTailMesh = new THREE.Mesh(midTailGeom, fishMaterial);

        midBodyMesh.rotation.z = Math.PI / 4;
        midTailMesh.rotation.z = Math.PI / 4;

        midGroup.add(midBodyMesh);
        midGroup.add(midTailMesh);

        //Maior distancia so 1 box
        const lowGeom = new THREE.BoxGeometry(
            1.6 * size,
            0.9 * size,
            4 * length
        );
        lowGeom.translate(0, 0, -2.0 * length);
        const lowMesh = new THREE.Mesh(lowGeom, fishMaterial);
        lowMesh.rotation.z = Math.PI / 4;

        this.lod = new THREE.LOD();
        this.lod.addLevel(highGroup, lodDistances[0]);
        this.lod.addLevel(midGroup, lodDistances[1]);
        this.lod.addLevel(lowMesh, lodDistances[2]);

        this.add(this.lod);

        this._size = size;
        this._length = length;
    }
    update_movement(){
        
        const t = performance.now() / 1000 // segundos
        const speed = 10;      // animation speed
        const amplitude = 0.5;  // rotation intensity


        // smooth movement
        let rotation =  Math.sin(t * speed * 0.9) * amplitude * 0.5;
        this.bones[1].rotation.y = rotation
    
        }
    update(camera) {
        if (this.lod && camera) this.lod.update(camera);
    }
}

export { MyFish };
