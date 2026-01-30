import * as THREE from 'three';

// A simple simplex noise generator (to avoid extra imports)
function SimplexNoise() {
    const F2 = 0.5 * (Math.sqrt(3.0) - 1.0), G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
    const grad3 = [ [1,1,0], [-1,1,0], [1,-1,0], [-1,-1,0], [1,0,1], [-1,0,1], [1,0,-1], [-1,0,-1], [0,1,1], [0,-1,1], [0,1,-1], [0,-1,-1] ];
    const p = [];
    for (let i=0; i < 256; i++) { p[i] = Math.floor(Math.random()*256); }
    const perm = []; 
    for(let i=0; i<512; i++) { perm[i]=p[i & 255]; }
    this.noise = function(xin, yin) {
        let n0, n1, n2;
        const s = (xin + yin) * F2;
        const i = Math.floor(xin + s), j = Math.floor(yin + s);
        const t = (i + j) * G2;
        const X0 = i - t, Y0 = j - t;
        const x0 = xin - X0, y0 = yin - Y0;
        let i1, j1;
        if(x0>y0) { i1=1; j1=0; } else { i1=0; j1=1; }
        const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2;
        const x2 = x0 - 1.0 + 2.0 * G2, y2 = y0 - 1.0 + 2.0 * G2;
        const ii = i & 255, jj = j & 255;
        const gi0 = perm[ii+perm[jj]] % 12, gi1 = perm[ii+i1+perm[jj+j1]] % 12, gi2 = perm[ii+1+perm[jj+1]] % 12;
        let t0 = 0.5 - x0*x0-y0*y0;
        if(t0<0) n0 = 0.0; else { t0 *= t0; n0 = t0 * t0 * (grad3[gi0][0] * x0 + grad3[gi0][1] * y0); }
        let t1 = 0.5 - x1*x1-y1*y1;
        if(t1<0) n1 = 0.0; else { t1 *= t1; n1 = t1 * t1 * (grad3[gi1][0] * x1 + grad3[gi1][1] * y1); }
        let t2 = 0.5 - x2*x2-y2*y2;
        if(t2<0) n2 = 0.0; else { t2 *= t2; n2 = t2 * t2 * (grad3[gi2][0] * x2 + grad3[gi2][1] * y2); }
        return 20.0 * (n0 + n1 + n2);
    }
}

class Heightmap extends THREE.Object3D {
    constructor(app, maxAnisotropyVal = 1) {
        super();
        this.app = app;
        this.cachedHeightmapData = null;
        this.ui = {
            supportsWireframe: true,
            supportsComplexity: true,
            complexityLabel: 'Complexity',
            complexityMin: 10,
            complexityMax: 100,
            complexityStep: 1,
            complexityDefault: 50
        };

        const loader = new THREE.TextureLoader();
        const terrain_texture = loader.load('textures/sand.jpg');

        terrain_texture.wrapS = THREE.RepeatWrapping;
        terrain_texture.wrapT = THREE.RepeatWrapping;
        terrain_texture.repeat.set(10, 10);
        terrain_texture.anisotropy = maxAnisotropyVal;
        this.terrain_texture = terrain_texture;

        const heightMap = this.createObject(50);
        this.add(heightMap);
    }

    createObject(complexity) {
        if (!this.cachedHeightmapData) {
            const width = 128, height = 128, size = width * height;
            this.cachedHeightmapData = new Uint8Array(size);
            const simplex = new SimplexNoise();
            for (let i = 0; i < size; i++) {
                const x = i % width, y = Math.floor(i / width);
                const amp1 = 0.5, freq1 = 64, amp2 = 0.25, freq2 = 32, amp3 = 0.125, freq3 = 16;
                const totalAmplitude = amp1 + amp2 + amp3;
                let noise = simplex.noise(x / (freq1/2), y / (freq1/2)) * amp1;
                noise += simplex.noise(x / (freq2/2), y / (freq2/2)) * amp2;
                noise += simplex.noise(x / (freq3/2), y / (freq3/2)) * amp3;
                const normalizedNoise = (noise / totalAmplitude) * 0.5 + 0.5;
                this.cachedHeightmapData[i] = normalizedNoise * 255;
            }
        }
        
        const segments = Math.floor(THREE.MathUtils.mapLinear(complexity, 10, 100, 32, 128));
        const width = segments, height = segments;
        
        const geometry = new THREE.PlaneGeometry(4, 4, width - 1, height - 1);
        const positionAttribute = geometry.getAttribute('position');
        for (let i = 0; i < positionAttribute.count; i++) {
            const u = (positionAttribute.getX(i) / 4) + 0.5;
            const v = (positionAttribute.getY(i) / 4) + 0.5;
            const tx = Math.floor(u * 127);
            const ty = Math.floor(v * 127);
            const heightValue = this.cachedHeightmapData[ty * 128 + tx] / 255.0;
            positionAttribute.setZ(i, heightValue * 1.0);
        }
        geometry.computeVertexNormals();
        
        const material = new THREE.MeshPhongMaterial({ color: "#C2B280", side: THREE.DoubleSide }); // new THREE.MeshStandardMaterial({ color: 0x44aa66, metalness: 0.1, roughness: 0.8 });
        material.map = this.terrain_texture; 
        const mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = -Math.PI / 2;
        mesh.receiveShadow = true;
        return mesh;
    }

}

export {Heightmap};
