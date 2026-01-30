import * as THREE from "three";

class Boid {
    /**
     * @param {MyFish} fish - fish instance with internal LOD
     * @param {Object} params - flocking parameteres
     */
    constructor(fish, params) {
        this.fish = fish;
        this.params = params;
        this.bbox = null;
        this.position = this.fish.lod.position.clone();
        this.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.2,
            (Math.random() - 0.5) * 0.2,
            (Math.random() - 0.5) * 0.2
        );
        this.acceleration = new THREE.Vector3();

        this.driftPhase = Math.random() * Math.PI * 2;
        this.driftSpeed = 0.5 + Math.random() * 0.5;
    }

    applyForce(f) {
        this.acceleration.add(f);
    }

    drift() {
        const time = Date.now() * 0.001;
        const drift = new THREE.Vector3(
            Math.sin(time * this.driftSpeed + this.driftPhase) * 0.02,
            Math.sin(time * this.driftSpeed * 0.7 + this.driftPhase + 1) * 0.01,
            Math.cos(time * this.driftSpeed * 1.1 + this.driftPhase + 2) * 0.02
        );
        return drift;
    }

    //flocking has 3 rules : separation, alignment and cohesion
    // this method enforces separation rule
    separation(others) {
        const steer = new THREE.Vector3();
        let count = 0;
        for (const o of others) {
            const d = this.position.distanceTo(o.position);
            if (d > 0 && d < this.params.separationRadius) {
                const diff = this.position
                    .clone()
                    .sub(o.position)
                    .normalize()
                    .divideScalar(d);
                steer.add(diff);
                count++;
            }
        }
        if (count > 0) steer.divideScalar(count);
        if (steer.lengthSq() > 0) {
            steer.setLength(this.params.maxSpeed);
            steer.sub(this.velocity);
            steer.clampLength(0, this.params.maxForce);
        }
        return steer; // if the fish is getting too close to other fish, it steers away
    }

    // this method enforces alignment rule
    alignment(others) {
        const sum = new THREE.Vector3();
        let count = 0;
        for (const o of others) {
            const d = this.position.distanceTo(o.position);
            if (d > 0 && d < this.params.neighborRadius) {
                sum.add(o.velocity);
                count++;
            }
        }
        if (count > 0) {
            sum.divideScalar(count);
            sum.setLength(this.params.maxSpeed);
            const steer = sum.sub(this.velocity);
            steer.clampLength(0, this.params.maxForce);
            return steer;
        }
        return new THREE.Vector3(); // the fish tries to align their velocity vector with the mean of the velocities of the othrer fishes
    }

    // this method enforces cohesion rule
    cohesion(others) {
        const center = new THREE.Vector3();
        let count = 0;
        for (const o of others) {
            const d = this.position.distanceTo(o.position);
            if (d > 0 && d < this.params.neighborRadius) {
                center.add(o.position);
                count++;
            }
        }
        if (count > 0) {
            center.divideScalar(count);
            const desired = center
                .sub(this.position)
                .setLength(this.params.maxSpeed);
            const steer = desired.sub(this.velocity);
            steer.clampLength(0, this.params.maxForce);
            return steer;
        }
        return new THREE.Vector3(); // the fish try to keep themselves close to the other fishes
    }

    avoidance(dangerousEntities) {
        const steer = new THREE.Vector3();
        let dangerDetected = false;

        for (const entity of dangerousEntities) {
            if (!entity ) continue;
            const dangerousObj = entity[0];
            const dangerousBox = entity[1];

            const intersection = this.bbox.intersectsBox(dangerousBox);
            const d = this.position.distanceTo(dangerousObj.position);

            // If within avoidance radius, flee!
            if (intersection) {
                
                // Direction away from the danger
                const diff = this.position.clone().sub(dangerousObj.position);
                const panicFactor = 1.0 / (d * d + 0.1); // +0.1 to avoid division by zero

                diff.normalize().multiplyScalar(panicFactor);
                steer.add(diff);
                dangerDetected = true;
            }
        }

        if (dangerDetected && steer.lengthSq() > 0) {
            // Make avoidance much stronger than other behaviors
            steer.normalize();
            steer.multiplyScalar(this.params.maxSpeed * 2); // Double speed when fleeing
            steer.sub(this.velocity);
            steer.clampLength(0, this.params.maxForce * 3); // Triple force for urgent escape
        }

        return steer;
    }

    // Enforce that the fish don't swim of bounds
    enforceBounds() {
        const b = this.params.bounds;
        const bounce = 0.5;

        if (this.position.x > b) {
            this.position.x = b;
            this.velocity.x *= -bounce;
        }
        if (this.position.x < -b) {
            this.position.x = -b;
            this.velocity.x *= -bounce;
        }
        if (this.position.z > b) {
            this.position.z = b;
            this.velocity.z *= -bounce;
        }
        if (this.position.z < -b) {
            this.position.z = -b;
            this.velocity.z *= -bounce;
        }

        const minY = 0;
        const groundRepulsionDistance = 2;
        const groundRepulsionStrength = 0.05;
        if (this.position.y < groundRepulsionDistance) {
            const force =
                (groundRepulsionDistance - this.position.y) *
                groundRepulsionStrength;
            this.velocity.y += force;
        }
        if (this.position.y < minY) {
            this.position.y = minY;
            this.velocity.y = Math.abs(this.velocity.y);
        }

        if (this.position.y > b) {
            this.position.y = b;
            this.velocity.y = -Math.abs(this.velocity.y);
        }
    }

    update(others, camera, dangerousEntities = []) {
        const sep = this.separation(others).multiplyScalar(1.2);
        const ali = this.alignment(others).multiplyScalar(1.5);
        const coh = this.cohesion(others).multiplyScalar(1.5);
        const avoid = this.avoidance(dangerousEntities).multiplyScalar(3.0); // Avoidance with high priority
        const drift = this.drift().multiplyScalar(2.0);
        this.applyForce(sep); //aply the rules to the current acceleration
        this.applyForce(ali);
        this.applyForce(coh);
        this.applyForce(avoid); // Aply Forces

        this.applyForce(drift);

        this.velocity.add(this.acceleration);
        this.velocity.clampLength(0, this.params.maxSpeed);
        this.position.add(this.velocity);
        this.acceleration.set(0, 0, 0);

        this.enforceBounds();

        this.fish.lod.position.copy(this.position);

        if (this.velocity.lengthSq() > 1e-6) {
            const currentForward = new THREE.Vector3(0, 0, 1).applyQuaternion(
                this.fish.lod.quaternion
            );
            const targetDirection = this.velocity.clone().normalize();
            const smoothDirection = currentForward.lerp(targetDirection, 0.1);
            this.fish.lod.lookAt(this.position.clone().add(smoothDirection));
        }

        if (this.fish.update_movement) {
            //skeleton movement
            this.fish.update_movement();
        }

        if (this.fish.update && camera) {
            this.fish.update(camera);
        }
    }
}

export { Boid };
