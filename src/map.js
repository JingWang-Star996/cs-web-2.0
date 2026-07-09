// 地图生成系统
import * as THREE from 'three';
import { MAP_SIZE } from './config.js';

export function createMap(scene, walls) {
    // 地面 - 沙漠PBR材质
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(MAP_SIZE, MAP_SIZE),
        new THREE.MeshStandardMaterial({
            color: 0xC2B280, // 沙漠色
            roughness: 0.9,
            metalness: 0.1
        })
    );
    ground.rotation.x = -Math.PI/2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // 墙壁材质 - 沙漠建筑
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0xD4A574, // 沙黄色
        roughness: 0.8,
        metalness: 0.2
    });
    
    const addWall = (x, z, w, h, d) => { 
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat); 
        m.position.set(x, h/2, z); 
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m); 
        walls.push({minX: x-w/2, maxX: x+w/2, minZ: z-d/2, maxZ: z+d/2}); 
    };
    
    // 边界墙
    addWall(0, -MAP_SIZE/2, MAP_SIZE, 40, 10);
    addWall(0, MAP_SIZE/2, MAP_SIZE, 40, 10);
    addWall(-MAP_SIZE/2, 0, 10, 40, MAP_SIZE);
    addWall(MAP_SIZE/2, 0, 10, 40, MAP_SIZE);
    
    // 掩体材质
    const coverMat = new THREE.MeshStandardMaterial({ 
        color: 0x8B6F47, 
        roughness: 0.8, 
        metalness: 0.2 
    });
    
    const addCover = (x, z, w, h, d) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), coverMat);
        m.position.set(x, h/2, z);
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
        walls.push({minX: x-w/2, maxX: x+w/2, minZ: z-d/2, maxZ: z+d/2});
    };
    
    // Dust2风格布局
    // T出生点区域 (下方)
    addCover(-20, 45, 15, 15, 10);
    addCover(20, 45, 15, 15, 10);
    
    // CT出生点区域 (上方)
    addCover(-20, -45, 15, 15, 10);
    addCover(20, -45, 15, 15, 10);
    
    // 中门区域
    addCover(-8, 0, 6, 20, 15);
    addCover(8, 0, 6, 20, 15);
    
    // A点区域 (右上)
    addCover(35, -25, 12, 12, 12);
    addCover(45, -35, 10, 10, 10);
    
    // B点区域 (左上)
    addCover(-35, -25, 12, 12, 12);
    addCover(-45, -35, 10, 10, 10);
    
    // 箱子装饰
    const boxMat = new THREE.MeshStandardMaterial({ 
        color: 0x8B4513, 
        roughness: 0.9, 
        metalness: 0.1 
    });
    
    const addBox = (x, z, size) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), boxMat);
        m.position.set(x, size/2, z);
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
        walls.push({minX: x-size/2, maxX: x+size/2, minZ: z-size/2, maxZ: z+size/2});
    };
    
    // 散布箱子
    addBox(-15, 20, 4);
    addBox(15, -20, 4);
    addBox(-25, -15, 3);
    addBox(25, 15, 3);
    addBox(0, 30, 3);
    addBox(0, -30, 3);
    
    // 桶装饰
    const barrelMat = new THREE.MeshStandardMaterial({ 
        color: 0x444444, 
        roughness: 0.7, 
        metalness: 0.5 
    });
    
    const addBarrel = (x, z) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 5, 12), barrelMat);
        m.position.set(x, 2.5, z);
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
        walls.push({minX: x-2, maxX: x+2, minZ: z-2, maxZ: z+2});
    };
    
    addBarrel(-30, 10);
    addBarrel(30, -10);
    addBarrel(-10, -35);
    addBarrel(10, 35);
}
