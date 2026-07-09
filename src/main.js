// CS起源网页版 - 主入口
import * as THREE from 'three';
import { MAP_SIZE, PLAYER_SPEED, WIN_SCORE, KNIFE, WEAPONS } from './config.js';
import { playSound, resumeAudio } from './audio.js';
import { createMap } from './map.js';
import { createWeaponModel, getCurrentWeapon, switchWeapon, equipWeapon, updateViewmodel, toggleZoom, updateZoom, reload } from './weapon.js';
import { setupTouchControls, touch } from './controls.js';
import { updateHUD, updateScore, updateKillCards, addKillMsg, triggerDamageEffect, triggerFireEffect, generateShop } from './hud.js';
import { createBots, respawnBot, updateBots } from './bot.js';
import { createRagdoll, updateRagdolls } from './ragdoll.js';

// 游戏状态
let camera, scene, renderer;
let velocity = new THREE.Vector3();
let raycaster, aiRaycaster;
let walls = [], bots = [], headHitboxes = [];
let weaponMesh;
let lastTime = performance.now();
let ragdolls = [];

let gameState = { active: false, ctScore: 0, tScore: 0, respawning: false, kills: 0 };
let player = { 
    hp: 100, 
    money: 800, 
    team: 'CT', 
    activeSlot: 1, 
    inventory: [null, null, KNIFE], 
    lastShot: 0, 
    reloading: false, 
    isInvulnerable: false, 
    isZoomed: false,
    gameState: null
};

let controls;

// 初始化
function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 0, 200);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.y = 10;
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    // 环境光
    const amb = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(amb);
    
    // 方向光（带阴影）
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(50, 100, 30);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 2048;
    dir.shadow.mapSize.height = 2048;
    dir.shadow.camera.near = 0.5;
    dir.shadow.camera.far = 300;
    dir.shadow.camera.left = -100;
    dir.shadow.camera.right = 100;
    dir.shadow.camera.top = 100;
    dir.shadow.camera.bottom = -100;
    scene.add(dir);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);

    raycaster = new THREE.Raycaster();
    aiRaycaster = new THREE.Raycaster();

    createMap(scene, walls);
    weaponMesh = createWeaponModel(camera);
    
    player.inventory[1] = { ...WEAPONS[0] };
    player.inventory[2] = { ...KNIFE };
    switchWeapon(1, player, updateHUD, () => updateViewmodel(weaponMesh, player), () => updateZoom(player, camera));
    
    generateShop(WEAPONS, (w) => {
        if (player.money >= w.price) {
            player.money -= w.price;
            equipWeapon(w, player, (slot) => switchWeapon(slot, player, updateHUD, () => updateViewmodel(weaponMesh, player), () => updateZoom(player, camera)), updateHUD);
        }
    });
    
    // 设置控制
    controls = setupTouchControls(renderer, camera, {
        onStart: () => {
            document.getElementById('instructions').style.display = 'none';
            document.getElementById('hud').style.display = 'block';
            gameState.active = true;
            resumeAudio();
        },
        onShoot: () => shoot(performance.now()),
        onReload: () => reload(player, weaponMesh, updateHUD),
        onJump: () => { if (camera.position.y <= 12) velocity.y += 6.8; },
        onSwitchWeapon: (slot) => switchWeapon(slot, player, updateHUD, () => updateViewmodel(weaponMesh, player), () => updateZoom(player, camera)),
        onToggleZoom: () => toggleZoom(player, camera, () => updateZoom(player, camera)),
        onToggleShop: () => {
            const menu = document.getElementById('buyMenu');
            menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
        }
    });
    
    player.gameState = gameState;
    startRound();
}

function startRound() {
    gameState.active = true;
    gameState.ctScore = 0; 
    gameState.tScore = 0; 
    gameState.kills = 0;
    document.getElementById('score-ct').innerText = 0;
    document.getElementById('score-t').innerText = 0;
    document.getElementById('round-over').style.display = 'none';
    updateKillCards(0);

    bots.forEach(b => scene.remove(b));
    bots = []; 
    headHitboxes = [];
    
    createBots(scene, bots, headHitboxes, player);
    spawnPlayer();
    player.hp = 100; 
    player.money = 800;
    updateHUD(player);
}

function spawnPlayer() {
    const xBase = (Math.random() > 0.5 ? 1 : -1) * 40;
    const zBase = player.team === 'CT' ? -45 : 45;
    camera.position.set(xBase, 10, zBase);
    velocity.set(0, 0, 0);
    
    player.isInvulnerable = true;
    setTimeout(() => { player.isInvulnerable = false; }, 1000);
}

function shoot(time) {
    const w = getCurrentWeapon(player);
    if (!w || player.reloading || !gameState.active) return;
    
    if (w.type === 'knife') {
        if (time - player.lastShot < w.rate) return;
        player.lastShot = time;
        weaponMesh.position.z += 0.4;
        setTimeout(() => weaponMesh.position.z -= 0.4, 100);
        playSound('knife');
        
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        const hits = raycaster.intersectObjects(scene.children);
        for(let hit of hits) {
            if (hit.distance > 20) break;
            const obj = hit.object;
            if (bots.includes(obj) && !obj.userData.isDead && obj.userData.team !== player.team) {
                applyDamage(obj, w.damage, false);
            }
            if (!obj.userData.team) break;
        }
        return;
    }

    if (w.clip <= 0) { reload(player, weaponMesh, updateHUD); return; }
    if (time - player.lastShot < w.rate) return;

    w.clip--;
    player.lastShot = time;
    triggerFireEffect();
    
    if (w.type === 'sniper') playSound('shoot_awp');
    else if (w.type === 'pistol') playSound('shoot_pistol');
    else playSound('shoot_rifle');
    
    weaponMesh.position.z += 0.15;
    setTimeout(() => weaponMesh.position.z -= 0.15, 50);
    updateHUD(player);

    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(scene.children);
    
    for (let hit of hits) {
        if (hit.distance > 2000) continue;
        const obj = hit.object;
        
        if (bots.includes(obj)) {
            if (obj.userData.team !== player.team && !obj.userData.isDead) {
                applyDamage(obj, w.damage, false);
            }
            break;
        }
        if (headHitboxes.includes(obj)) {
            const bot = obj.userData.parent;
            if (bot.userData.team !== player.team && !bot.userData.isDead) {
                applyDamage(bot, w.damage * 4, true);
            }
            break;
        }
        if (!obj.userData.team && !obj.userData.parent) break;
    }
}

function applyDamage(target, dmg, isHS) {
    if (target.userData.isInvulnerable) return;

    target.userData.hp -= dmg;
    target.traverse(child => {
        if(child.material && child.material.emissive) {
            child.material.emissive.setHex(0xff0000);
            setTimeout(() => child.material.emissive.setHex(0x000000), 100);
        }
    });

    if (target.userData.hp <= 0) {
        killBot(target, true, isHS);
    }
}

function killBot(bot, byPlayer, isHS) {
    bot.userData.isDead = true;
    
    // 创建布娃娃
    const color = bot.userData.team === 'CT' ? 0x55aaff : 0xff4444;
    createRagdoll(bot.position, color, scene, ragdolls);
    
    bot.visible = false;
    bot.position.y = -1000;
    
    const w = byPlayer ? getCurrentWeapon(player).name : "Rifle";

    if (byPlayer) {
        player.money += 300;
        gameState.kills++;
        updateKillCards(gameState.kills);
        addKillMsg("You", "Enemy", w, isHS);
    } else {
        addKillMsg("Bot", "Enemy", "Rifle", false);
    }
    
    if (bot.userData.team === 'T') gameState.ctScore++;
    else gameState.tScore++;
    updateScore(gameState);
    
    setTimeout(() => respawnBot(bot, player), 3000);
}

function checkWall(p) { 
    for(let w of walls) {
        if(p.x + 3 > w.minX && p.x - 3 < w.maxX && p.z + 3 > w.minZ && p.z - 3 < w.maxZ) {
            return true;
        }
    }
    return false; 
}

function updatePhysics(delta) {
    velocity.y -= 20 * delta;
    
    if (gameState.active && controls) {
        const moveState = controls.getMoveState();
        const playerYaw = controls.getYaw();
        
        const speed = PLAYER_SPEED;
        const camDir = new THREE.Vector3();
        camera.getWorldDirection(camDir);
        camDir.y = 0;
        camDir.normalize();
        const camRight = new THREE.Vector3();
        camRight.crossVectors(camDir, camera.up).normalize();
        
        const moveVec = new THREE.Vector3();
        if (moveState.moveF) moveVec.add(camDir);
        if (moveState.moveB) moveVec.sub(camDir);
        if (moveState.moveR) moveVec.add(camRight);
        if (moveState.moveL) moveVec.sub(camRight);
        
        if (touch.joyActive) {
            const forward = new THREE.Vector3(-Math.sin(playerYaw), 0, -Math.cos(playerYaw));
            const right = new THREE.Vector3(Math.cos(playerYaw), 0, -Math.sin(playerYaw));
            moveVec.add(forward.multiplyScalar(-touch.joyY));
            moveVec.add(right.multiplyScalar(touch.joyX));
        }
        
        moveVec.normalize().multiplyScalar(speed * delta);
        
        const oldPos = camera.position.clone();
        camera.position.x += moveVec.x;
        if (checkWall(camera.position)) camera.position.x = oldPos.x;
        
        camera.position.z += moveVec.z;
        if (checkWall(camera.position)) camera.position.z = oldPos.z;
    }
    
    camera.position.y += velocity.y * delta;
    if (camera.position.y < 10) {
        velocity.y = 0;
        camera.position.y = 10;
    }
    
    if (controls) {
        camera.rotation.y = controls.getYaw();
        camera.rotation.x = controls.getPitch();
    }
}

function animate() {
    requestAnimationFrame(animate);
    const time = performance.now();
    const delta = (time - lastTime) / 1000;
    lastTime = time;
    
    updatePhysics(delta);
    if (touch.firing) shoot(time);
    updateBots(delta, time, bots, player, camera, scene, aiRaycaster, walls, checkWall);
    updateRagdolls(delta, ragdolls, scene);
    
    // 检查玩家死亡
    if (player.hp <= 0 && !gameState.respawning) {
        gameState.respawning = true;
        gameState.tScore++;
        updateScore(gameState);
        document.getElementById('respawn-overlay').style.display = 'flex';
        let t = 3;
        document.getElementById('respawn-timer').innerText = t;
        const iv = setInterval(() => {
            t--;
            document.getElementById('respawn-timer').innerText = t;
            if(t <= 0) {
                clearInterval(iv);
                gameState.respawning = false;
                document.getElementById('respawn-overlay').style.display = 'none';
                player.hp = 100;
                player.money = Math.max(0, player.money - 500);
                spawnPlayer();
                updateHUD(player);
            }
        }, 1000);
    }
    
    // 检查回合结束
    if (gameState.ctScore >= WIN_SCORE || gameState.tScore >= WIN_SCORE) {
        gameState.active = false;
        document.getElementById('round-over').style.display = 'flex';
        setTimeout(startRound, 5000);
    }
    
    renderer.render(scene, camera);
}

// 窗口大小调整
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// 启动游戏
init();
animate();
