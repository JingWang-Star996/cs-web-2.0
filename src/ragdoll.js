// 布娃娃系统
import * as THREE from 'three';

export function createRagdoll(position, color, scene, ragdolls) {
    const parts = [];
    const bodyColor = new THREE.Color(color);
    
    // 方块风格布娃娃
    const head = new THREE.Mesh(
        new THREE.BoxGeometry(4, 4, 4),
        new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.8 })
    );
    head.position.set(position.x, position.y + 14, position.z);
    head.castShadow = true;
    scene.add(head);
    
    const torso = new THREE.Mesh(
        new THREE.BoxGeometry(4, 6, 2),
        new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.7, metalness: 0.2 })
    );
    torso.position.set(position.x, position.y + 9, position.z);
    torso.castShadow = true;
    scene.add(torso);
    
    const arm1 = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.7 })
    );
    arm1.position.set(position.x + 3, position.y + 9, position.z);
    arm1.castShadow = true;
    scene.add(arm1);
    
    const arm2 = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.7 })
    );
    arm2.position.set(position.x - 3, position.y + 9, position.z);
    arm2.castShadow = true;
    scene.add(arm2);
    
    const leg1 = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.8 })
    );
    leg1.position.set(position.x + 1, position.y + 3, position.z);
    leg1.castShadow = true;
    scene.add(leg1);
    
    const leg2 = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.8 })
    );
    leg2.position.set(position.x - 1, position.y + 3, position.z);
    leg2.castShadow = true;
    scene.add(leg2);
    
    parts.push(head, torso, arm1, arm2, leg1, leg2);
    
    const ragdoll = {
        parts: parts,
        velocities: parts.map(() => new THREE.Vector3(
            (Math.random() - 0.5) * 10,
            Math.random() * 8 + 5,
            (Math.random() - 0.5) * 10
        )),
        rotations: parts.map(() => new THREE.Vector3(
            (Math.random() - 0.5) * 0.3,
            (Math.random() - 0.5) * 0.3,
            (Math.random() - 0.5) * 0.3
        )),
        life: 2.0
    };
    
    ragdolls.push(ragdoll);
}

export function updateRagdolls(delta, ragdolls, scene) {
    for (let i = ragdolls.length - 1; i >= 0; i--) {
        const ragdoll = ragdolls[i];
        ragdoll.life -= delta;
        
        if (ragdoll.life <= 0) {
            ragdoll.parts.forEach(part => scene.remove(part));
            ragdolls.splice(i, 1);
            continue;
        }
        
        // 物理模拟
        for (let j = 0; j < ragdoll.parts.length; j++) {
            const part = ragdoll.parts[j];
            const vel = ragdoll.velocities[j];
            const rot = ragdoll.rotations[j];
            
            vel.y -= 20 * delta;
            
            vel.x *= 0.98;
            vel.z *= 0.98;
            
            part.position.add(vel.clone().multiplyScalar(delta));
            part.rotation.x += rot.x;
            part.rotation.y += rot.y;
            part.rotation.z += rot.z;
            
            if (part.position.y < 2) {
                part.position.y = 2;
                vel.y = -vel.y * 0.3;
                vel.x *= 0.8;
                vel.z *= 0.8;
            }
        }
        
        // 淡出
        if (ragdoll.life < 0.5) {
            const opacity = ragdoll.life / 0.5;
            ragdoll.parts.forEach(part => {
                part.material.transparent = true;
                part.material.opacity = opacity;
            });
        }
    }
}
