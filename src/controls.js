// 触摸控制系统
export const touch = {
    joyActive: false, joyId: -1, joyCx: 0, joyCy: 0, joyX: 0, joyY: 0,
    lookActive: false, lookId: -1, lookLx: 0, lookLy: 0,
    firing: false, aiming: false
};

export const LOOK_SENS = 0.004;
export const JOY_MAX = 50;

export function setupTouchControls(renderer, camera, callbacks) {
    const { onShoot, onReload, onJump, onSwitchWeapon, onToggleZoom, onToggleShop } = callbacks;
    
    let playerYaw = 0, playerPitch = 0;
    const moveState = { moveF: false, moveB: false, moveL: false, moveR: false };
    
    const inst = document.getElementById('instructions');
    const joystick = document.getElementById('joystick');
    const knob = document.getElementById('joystick-knob');
    const canvas = renderer.domElement;
    
    document.querySelectorAll('.touch-btn').forEach(b => b.style.display = 'flex');
    
    // 开始按钮
    inst.addEventListener('click', () => callbacks.onStart());
    inst.addEventListener('touchstart', e => { e.preventDefault(); callbacks.onStart(); }, { passive: false });
    
    // 摇杆
    joystick.addEventListener('touchstart', e => {
        e.preventDefault(); e.stopPropagation();
        const t = e.changedTouches[0];
        touch.joyId = t.identifier;
        touch.joyActive = true;
        const rect = joystick.getBoundingClientRect();
        touch.joyCx = rect.left + rect.width / 2;
        touch.joyCy = rect.top + rect.height / 2;
    }, { passive: false });
    
    // 右侧视角
    canvas.addEventListener('touchstart', e => {
        e.preventDefault();
        for (const t of e.changedTouches) {
            if (touch.lookId === -1) {
                touch.lookId = t.identifier;
                touch.lookActive = true;
                touch.lookLx = t.clientX;
                touch.lookLy = t.clientY;
            }
        }
    }, { passive: false });
    
    // touchmove
    document.addEventListener('touchmove', e => {
        for (const t of e.changedTouches) {
            if (touch.joyId === t.identifier) {
                let dx = t.clientX - touch.joyCx;
                let dy = t.clientY - touch.joyCy;
                const dist = Math.hypot(dx, dy);
                if (dist > JOY_MAX) { dx = dx / dist * JOY_MAX; dy = dy / dist * JOY_MAX; }
                touch.joyX = dx / JOY_MAX;
                touch.joyY = dy / JOY_MAX;
                knob.style.transform = `translate(${dx}px, ${dy}px)`;
            }
            if (touch.lookId === t.identifier) {
                const dx = t.clientX - touch.lookLx;
                const dy = t.clientY - touch.lookLy;
                playerYaw -= dx * LOOK_SENS;
                playerPitch -= dy * LOOK_SENS;
                playerPitch = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, playerPitch));
                touch.lookLx = t.clientX;
                touch.lookLy = t.clientY;
            }
        }
    }, { passive: false });
    
    // touchend
    function handleTouchEnd(e) {
        for (const t of e.changedTouches) {
            if (touch.joyId === t.identifier) {
                touch.joyId = -1; touch.joyActive = false; touch.joyX = 0; touch.joyY = 0;
                knob.style.transform = 'translate(0, 0)';
            }
            if (touch.lookId === t.identifier) {
                touch.lookId = -1; touch.lookActive = false;
            }
        }
    }
    document.addEventListener('touchend', handleTouchEnd);
    document.addEventListener('touchcancel', handleTouchEnd);
    
    // 按钮
    function addBtn(id, onStart, onEnd) {
        const btn = document.getElementById(id);
        btn.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (onStart) onStart(); }, { passive: false });
        btn.addEventListener('touchend', e => { e.preventDefault(); if (onEnd) onEnd(); }, { passive: false });
        btn.addEventListener('touchcancel', () => { if (onEnd) onEnd(); });
        btn.addEventListener('mousedown', e => { e.preventDefault(); if (onStart) onStart(); });
        btn.addEventListener('mouseup', () => { if (onEnd) onEnd(); });
    }
    
    addBtn('btn-fire', () => { touch.firing = true; }, () => { touch.firing = false; });
    addBtn('btn-aim', () => { touch.aiming = true; onToggleZoom(); }, () => { touch.aiming = false; onToggleZoom(); });
    addBtn('btn-reload', () => { onReload(); });
    addBtn('btn-jump', () => { onJump(); });
    addBtn('btn-shop', () => { onToggleShop(); });
    addBtn('btn-w1', () => { onSwitchWeapon(0); });
    addBtn('btn-w2', () => { onSwitchWeapon(1); });
    addBtn('btn-w3', () => { onSwitchWeapon(2); });
    
    // 键盘
    document.addEventListener('keydown', e => {
        switch (e.code) {
            case 'KeyW': moveState.moveF = true; break;
            case 'KeyS': moveState.moveB = true; break;
            case 'KeyA': moveState.moveL = true; break;
            case 'KeyD': moveState.moveR = true; break;
            case 'Space': e.preventDefault(); onJump(); break;
            case 'KeyR': onReload(); break;
            case 'Digit1': onSwitchWeapon(0); break;
            case 'Digit2': onSwitchWeapon(1); break;
            case 'Digit3': onSwitchWeapon(2); break;
            case 'KeyQ': onToggleZoom(); break;
            case 'KeyB': onToggleShop(); break;
        }
    });
    document.addEventListener('keyup', e => {
        switch (e.code) {
            case 'KeyW': moveState.moveF = false; break;
            case 'KeyS': moveState.moveB = false; break;
            case 'KeyA': moveState.moveL = false; break;
            case 'KeyD': moveState.moveR = false; break;
        }
    });
    
    // 返回状态访问器
    return {
        getMoveState: () => moveState,
        getYaw: () => playerYaw,
        getPitch: () => playerPitch
    };
}
