// 武器系统
import * as THREE from 'three';
import { WEAPONS, KNIFE } from './config.js';

export function createWeaponModel(camera) {
    const weaponMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.35, 1.8),
        new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.5,
            metalness: 0.8
        })
    );
    weaponMesh.position.set(0.5, -0.4, -0.8);
    camera.add(weaponMesh);
    return weaponMesh;
}

export function getCurrentWeapon(player) {
    return player.inventory[player.activeSlot];
}

export function switchWeapon(slotIndex, player, updateHUD, updateViewmodel, updateZoom) {
    if (player.reloading) return;
    if (!player.inventory[slotIndex]) return;
    
    player.activeSlot = slotIndex;
    player.isZoomed = false;
    updateZoom();
    updateHUD();
    updateViewmodel();
}

export function equipWeapon(wTemplate, player, switchWeapon, updateHUD) {
    const w = { ...wTemplate };
    if (w.type === 'rifle' || w.type === 'sniper') {
        player.inventory[0] = w;
        switchWeapon(0, player);
    } else if (w.type === 'pistol') {
        player.inventory[1] = w;
        switchWeapon(1, player);
    }
    updateHUD();
}

export function updateViewmodel(weaponMesh, player) {
    const w = getCurrentWeapon(player);
    if (!w) return;
    
    if (w.type === 'knife') {
        weaponMesh.scale.set(1, 0.5, 0.5);
        weaponMesh.position.set(0.5, -0.4, -0.6);
    } else if (w.type === 'pistol') {
        weaponMesh.scale.set(1, 1, 1);
        weaponMesh.position.set(0.5, -0.4, -0.8);
    } else {
        weaponMesh.scale.set(1, 1, 2);
        weaponMesh.position.set(0.5, -0.4, -1.0);
    }
    
    if (w.type === 'sniper') weaponMesh.material.color.setHex(0x224422);
    else if (w.type === 'knife') weaponMesh.material.color.setHex(0x555555);
    else weaponMesh.material.color.setHex(0x222222);
}

export function toggleZoom(player, camera, updateZoom) {
    const w = getCurrentWeapon(player);
    if (!w || !w.zoom) return;
    player.isZoomed = !player.isZoomed;
    updateZoom();
}

export function updateZoom(player, camera) {
    const w = getCurrentWeapon(player);
    const overlay = document.getElementById('scope-overlay');
    const crosshair = document.getElementById('crosshair-wrapper');
    
    if (player.isZoomed && w && w.zoom) {
        if (w.zoom === 'simple') {
            camera.fov = 45;
            overlay.style.display = 'none';
            crosshair.style.display = 'flex';
        } else if (w.zoom === 'scope') {
            camera.fov = 15;
            overlay.style.display = 'block';
            crosshair.style.display = 'none';
        }
    } else {
        camera.fov = 75;
        overlay.style.display = 'none';
        crosshair.style.display = 'flex';
    }
    camera.updateProjectionMatrix();
}

export function reload(player, weaponMesh, updateHUD) {
    const w = getCurrentWeapon(player);
    if (!w || w.type === 'knife') return;
    if (player.reloading || w.clip === WEAPONS.find(x=>x.name===w.name).clip || w.res <= 0) return;
    
    player.reloading = true;
    player.isZoomed = false;
    
    weaponMesh.rotation.x = -0.5;
    
    const barContainer = document.getElementById('reload-bar-container');
    const bar = document.getElementById('reload-bar');
    barContainer.style.display = 'block';
    bar.style.width = '0%';
    bar.style.transition = `width ${w.reload}ms linear`;
    requestAnimationFrame(() => bar.style.width = '100%');

    setTimeout(() => {
        const fullClip = WEAPONS.find(x=>x.name===w.name).clip;
        const need = fullClip - w.clip;
        const take = Math.min(need, w.res);
        w.clip += take;
        w.res -= take;
        
        player.reloading = false;
        weaponMesh.rotation.x = 0;
        updateHUD();
        barContainer.style.display = 'none';
        bar.style.transition = 'none'; 
        bar.style.width = '0%';
    }, w.reload);
}
