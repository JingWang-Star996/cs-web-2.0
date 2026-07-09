// Bot AI系统
import * as THREE from 'three';
import { createBlockCharacter } from './character.js';
import { BOT_COUNT } from './config.js';

export function createBots(scene, bots, headHitboxes, player) {
    for(let i = 0; i < BOT_COUNT; i++) {
        const isT = i >= 7; 
        const team = isT ? 'T' : 'CT';
        
        // 创建方块角色
        const bot = createBlockCharacter(team);
        
        // 头部碰撞体（不可见）
        const headGeo = new THREE.BoxGeometry(4, 4, 4);
        const head = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ 
            color: 0xffaaaa, 
            transparent: true, 
            opacity: 0 
        })); 
        head.position.y = 14;
        head.userData = { parent: bot };
        bot.add(head);
        headHitboxes.push(head);
        
        bot.userData.team = team;
        bot.userData.hp = 100;
        bot.userData.isDead = false;
        bot.userData.nextThink = 0;
        bot.userData.moveDir = new THREE.Vector3();
        bot.userData.isInvulnerable = false;
        
        scene.add(bot);
        bots.push(bot);
        respawnBot(bot, player);
    }
}

export function respawnBot(bot, player) {
    if(!player.gameState || !player.gameState.active) return;
    bot.visible = true; 
    bot.userData.isDead = false; 
    bot.userData.hp = 100;
    bot.position.set(
        (Math.random() - 0.5) * 80, 
        0, 
        bot.userData.team === 'CT' ? -45 : 45
    );
    bot.userData.isInvulnerable = true;
    bot.traverse(child => {
        if(child.material) {
            child.material.emissive && child.material.emissive.setHex(0xffffff);
        }
    });
    setTimeout(() => { 
        bot.userData.isInvulnerable = false;
        bot.traverse(child => {
            if(child.material && child.material.emissive) {
                child.material.emissive.setHex(0x000000);
            }
        });
    }, 1000);
}

export function updateBots(delta, time, bots, player, camera, scene, aiRaycaster, walls, checkWall) {
    const pPos = camera.position;
    bots.forEach(bot => {
        if (bot.userData.isDead) return;
        if (time > bot.userData.nextThink) {
            bot.userData.nextThink = time + 300;
            let target = null, minDist = 200;

            if (bot.userData.team !== player.team && !player.gameState.respawning) {
                const dist = bot.position.distanceTo(pPos);
                if (dist < minDist && canSeeTarget(bot, pPos, null, scene, aiRaycaster)) { 
                    minDist = dist; 
                    target = 'player'; 
                }
            }
            for (let other of bots) {
                if (other === bot || other.userData.isDead || other.userData.team === bot.userData.team) continue;
                const dist = other.position.distanceTo(bot.position);
                if (dist < minDist && canSeeTarget(bot, other.position, other, scene, aiRaycaster)) { 
                    minDist = dist; 
                    target = other; 
                }
            }

            if (target) {
                const targetPos = (target === 'player') ? pPos : target.position;
                bot.userData.moveDir = new THREE.Vector3().subVectors(targetPos, bot.position).normalize();
                if (Math.random() < 0.08) botShoot(bot, targetPos, target, player, camera, scene);
            } else {
                bot.userData.moveDir.set(Math.random()-0.5, 0, Math.random()-0.5).normalize();
            }
        }
        const step = bot.userData.moveDir.clone().multiplyScalar(15 * delta);
        const next = bot.position.clone().add(step);
        bot.lookAt(bot.position.clone().add(bot.userData.moveDir));
        if(!checkWall(next)) bot.position.add(step); else bot.userData.moveDir.negate();
    });
}

function canSeeTarget(bot, targetPos, targetObj, scene, aiRaycaster) {
    const start = bot.position.clone().add(new THREE.Vector3(0, 8, 0));
    const dir = new THREE.Vector3().subVectors(targetPos, start).normalize();
    const distToTarget = start.distanceTo(targetPos);
    aiRaycaster.set(start, dir);
    const intersects = aiRaycaster.intersectObjects(scene.children);
    if (intersects.length > 0) {
        const hit = intersects[0];
        if (hit.distance < distToTarget) {
            const obj = hit.object;
            if (obj === targetObj || (targetObj && targetObj.children && targetObj.children.includes(obj))) return true;
            if (!obj.userData.team && !obj.userData.parent) return false; 
        }
    }
    return true;
}

function botShoot(bot, targetPos, targetType, player, camera, scene) {
    const start = bot.position.clone().add(new THREE.Vector3(0,5,0));
    const end = targetPos.clone().add(new THREE.Vector3(0,-2,0));
    const tracer = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([start, end]), 
        new THREE.LineBasicMaterial({color: 0xffff00})
    );
    scene.add(tracer); 
    setTimeout(() => scene.remove(tracer), 50);

    if (targetType === 'player') {
        if (player.isInvulnerable) return;
        player.hp -= Math.floor(Math.random()*8)+2;
        if (player.hp <= 0) player.hp = 0;
    } else {
        if (targetType.userData.isInvulnerable) return;
        targetType.userData.hp -= 15;
        targetType.traverse(child => {
            if(child.material && child.material.emissive) {
                child.material.emissive.setHex(0xff0000);
                setTimeout(() => child.material.emissive.setHex(0x000000), 100);
            }
        });
        if (targetType.userData.hp <= 0) {
            targetType.userData.isDead = true;
            targetType.visible = false;
        }
    }
}
