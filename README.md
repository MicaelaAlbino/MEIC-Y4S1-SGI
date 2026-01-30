# SGI 2025/2026

## Class 1

## Group T01G02
| Name             | Number    | E-Mail             |
| ---------------- | --------- | ------------------ |
| Miguel Fonte         | 202108888 | up202108888@up.pt |
| Gonçalo Moreira         | 202205521 | up202205521@up.pt |
| Micaela Albino         | 202205527 | up202205527@up.pt |

----

### [PW2](pw2)

### Optimizations

- used Points for particle systems: Particle systems reuse a single BufferGeometry whose attributes are updated each frame; 
- Particle Recycling for bubbles particle system, Geometry Reuse with Typed Arrays;
- Anisotropic Filtering for terrain;
- Post-processing via EffectComposer;
- Level of Detail (LOD) for corals and fishes;
- Spatial Acceleration Structures for Collision Detection ( BVH  for complex static entities, Box3 for moving entities);
- use of Directional light instead of  Point Light for lighting;
- use of MIPMAPS for cave, rocks and submarine textures;
- Perlin Noise Shader used in corals had the computations reduced.

### Design Choices

- Modular scene structure separating environment, entities (submarine, fish), particle systems, and GUI logic;
- Use of simplified collision representations ( bounding boxes) for moving entities to ensure real-time performance;
- Underwater lighting design based on a primary directional light simulating sunlight and localized spotlights for the submarine;
- Post-processing pipeline based on EffectComposer to layer depth of field and HUD effects in a controlled order;
- Particle systems implemented using THREE.Points for marine snow, bubbles, and sand effects to minimize draw calls;
- Camera system supports multiple modes (free-fly, submarine, periscope) with camera-specific effects and controls;
- Use of textures for bubbles, dirt, and crosshair to reduce geometric complexity.

### Shader Implementations

- Custom post-processing shaders used for lens dirt, color tint and crosshair to simulate a periscope view, integrated via ShadowPasses in the Post-processing pipeline;
- Circular clipping shader applied after HUD elements to simulate a viewport cutoff;
- Depth of Field achieved using a Bokeh post-processing pass;
- Shaders designed as full-screen post-processing passes to operate on rendered scene textures;
- Uniform parameters exposed for easy tuning of shader intensity and visual effects;
- Coordinates Shader displays 3D coordinates as text on the screen in the HUD. The coordinates of the submarine are passed to the Shader. The Fragment shader uses a texture containing a SpriteSheet to draw the digits on the screen;
- Coral Perlin Noise Shader adds color variation and movement to corals. Vertex shader calculates a noise value (vNoise) that changes over time and Fragment shader mixes this noise with the coral texture to create natural color variations;
- Submarine Shield Shader creates a glowing shield effect around the submarine. Vertex shader calculates the normal for each vertex and Fragment shader uses the normal to control glow intensity, making the edges brighter.

### Known Limitations

- Particle interactions (bubbles, marine snow) do not collide with scene geometry;
- Collisions are implemented only between Boids and submarine and Boids and cave, using only AABB bounding box, not BVH;
- Textures are small, but not completly optimized (e.g., could be smaller sizes for bubbles, bigger size for CrossHair).


### Features Not Developed

- All features mentioned in the description were successfully implemented.

### ScreenShots

In this section, we provide some ScreenShots from the project.

![Initial Scene](pw2/screenshots/initial.png)

In this first image, we can see the initial scene of the project. All elements are visible, including the rocks, corals, fishes, cave, tv, submarine and particles.
The LODs for the Corals are also visible.

![Initial Scene](pw2/screenshots/initial2.png)

In this picture, the effect of the particles and the fog effect are visible.

![Initial Scene](pw2/screenshots/initial3.png)

From a close distance, we can see the bioluminescent colours in the corals, produced by the perlin noise, and the natural complex structure of the corals.

![Initial Scene](pw2/screenshots/controls.png)

We provide the list of controls that the user can use to interact with the scene.

![Initial Scene](pw2/screenshots/paul-george.png)

In this picture, Paul McCartney and George Harrison are seen waving at us from inside the yellow submarine.

![Initial Scene](pw2/screenshots/ringo-john.png)

In this picture, Ringo and John Lenon are seen waving at us from inside the yellow submarine.

![Initial Scene](pw2/screenshots/wireframe.png)

When checking the "Wireframe" checkbox, the meshes will display their wireframes.

![Initial Scene](pw2/screenshots/flocking.png)

Along with some fishes in the center of the scene circling, there are small fishes that have flocking behaviours.

![Initial Scene](pw2/screenshots/shield-select.png)

The Submarine has a shield, made using shaders, that can be activated and have its colour changed. The selection mode permits the user click on an object to highlight it.

![Initial Scene](pw2/screenshots/subview1.png)

The submarine camera can be used and it displays an HUD and coordinates, aswell as Depth of Field effect.

![Initial Scene](pw2/screenshots/subview2.png)

The submarine can be controled using WASD for turning and accelerating/braking, and ZC to turn it up/down.
When using the submarine's camera, we can explore the bottom of our scene using the submarine's lights.

![Initial Scene](pw2/screenshots/helpers.png)

If the user wishes, they can use the "Show Helpers" checkbox in controls to see the Outlines of the lights and bounding boxes.

![Initial Scene](pw2/screenshots/particles.png)

The marine snow is not the only particles implemented, bubbles that emerge from the ground and sand "puffs" caused by clicking in the sand were also implemented.

![Initial Scene](pw2/textures/digits.png)

The SpriteSheet created to implement the coordinates in the submarine camera.

-------

### Distribution of work

Gonçalo Moreira : 45% 

Micaela Albino : 45%

Miguel Fonte : 10%

Gonçalo Moreira
> Modeling and Geometry, Animation (Skinning and fish movement), Interaction (Flocking and parameter controls), Texturizing (Rock, Cave, Submarine, Tv and video textures), Shaders (Perlin Noise, Submarine shield and periscope camera coordinates), Lighting (Submarine Warning Light), Particles (Sand Puff, Bubble Particle system LOD), Optimizations

Micaela Albino
> Modeling and Geometry (Submarine, Coral Systems, Rocks and Cave), LOD (Corals), Animation (CoralSystems swaying), Interaction (Submarine movement and camera), Acceleration (BVH, Bounding Boxes and collisions), Texturizing (Fish, Corals, Bubble, MIPMAPs, Anisotropic Filtering), Lighting (Main Light Source, Shadows, Submarine front light), Shaders (Depth of Field, HUD), Particles (Snow, Bubbles), Optimizations

Miguel Fonte
> LOD (Fish), Animation (Fish keyframe), Interaction (Avoidance), Texturizing (Terrain)