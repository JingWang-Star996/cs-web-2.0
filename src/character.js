// 方块角色系统 - Minecraft风格
import * as THREE from 'three';

export function createBlockCharacter(team) {
    const group = new THREE.Group();
    
    // 材质
    const skinColor = 0xffdbac;
    const bodyColor = team === 'CT' ? 0x55aaff : 0xff4444;
    const pantsColor = 0x333333;
    
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.8 });
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.7, metalness: 0.2 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });
    
    // 头部 (4x4x4)
    const head = new THREE.Mesh(
        new THREE.BoxGeometry(4, 4, 4),
        skinMat
    );
    head.position.y = 14;
    head.castShadow = true;
    group.add(head);
    
    // 眼睛
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.5), eyeMat);
    eye1.position.set(-1, 14.5, 2);
    group.add(eye1);
    
    const eye2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.5), eyeMat);
    eye2.position.set(1, 14.5, 2);
    group.add(eye2);
    
    // 身体 (4x6x2)
    const torso = new THREE.Mesh(
        new THREE.BoxGeometry(4, 6, 2),
        bodyMat
    );
    torso.position.y = 9;
    torso.castShadow = true;
    group.add(torso);
    
    // 左臂 (2x6x2)
    const leftArm = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        bodyMat
    );
    leftArm.position.set(-3, 9, 0);
    leftArm.castShadow = true;
    group.add(leftArm);
    
    // 右臂 (2x6x2)
    const rightArm = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        bodyMat
    );
    rightArm.position.set(3, 9, 0);
    rightArm.castShadow = true;
    group.add(rightArm);
    
    // 左腿 (2x6x2)
    const leftLeg = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        pantsMat
    );
    leftLeg.position.set(-1, 3, 0);
    leftLeg.castShadow = true;
    group.add(leftLeg);
    
    // 右腿 (2x6x2)
    const rightLeg = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 2),
        pantsMat
    );
    rightLeg.position.set(1, 3, 0);
    rightLeg.castShadow = true;
    group.add(rightLeg);
    
    // 保存部件引用用于动画
    group.userData.leftArm = leftArm;
    group.userData.rightArm = rightArm;
    group.userData.leftLeg = leftLeg;
    group.userData.rightLeg = rightLeg;
    group.userData.walkPhase = 0;
    
    return group;
}
