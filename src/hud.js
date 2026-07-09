// HUD系统
export function updateHUD(player) {
    document.getElementById('hp').innerText = player.hp;
    document.getElementById('money').innerText = player.money;
    
    const w = player.inventory[player.activeSlot];
    if (w) {
        document.getElementById('clip').innerText = w.clip;
        document.getElementById('reserve').innerText = w.res;
        document.getElementById('weapon-name').innerText = w.name;
    }
    
    document.querySelectorAll('.shop-item').forEach(e => {
        e.style.opacity = player.money < parseInt(e.dataset.p) ? '0.3' : '1';
    });
    
    for(let i = 1; i <= 3; i++) {
        const slotEl = document.getElementById('slot-' + i);
        if(player.activeSlot === i-1) slotEl.classList.add('active');
        else slotEl.classList.remove('active');
    }
}

export function updateScore(gameState) {
    document.getElementById('score-ct').innerText = gameState.ctScore;
    document.getElementById('score-t').innerText = gameState.tScore;
}

export function updateKillCards(kills) {
    const container = document.getElementById('kill-cards');
    if (kills <= 10) {
        while (container.children.length < kills) {
            const div = document.createElement('div');
            div.className = 'kill-card';
            container.appendChild(div);
        }
        while (container.children.length > kills) container.removeChild(container.lastChild);
    } else {
        if (container.children.length < 10) {
            while (container.children.length < 9) {
                const div = document.createElement('div');
                div.className = 'kill-card';
                container.appendChild(div);
            }
            const counterDiv = document.createElement('div');
            counterDiv.className = 'kill-card-counter';
            container.appendChild(counterDiv);
        }
        const last = container.lastElementChild;
        if (last.className.includes('counter')) last.innerText = '+' + (kills - 9);
    }
}

export function addKillMsg(k, v, w, hs) {
    const box = document.getElementById('kill-feed-container');
    const div = document.createElement('div');
    div.className = 'kill-msg' + (hs ? ' hs' : '');
    div.innerHTML = `${k} <span style="color:#ddd;font-size:12px">[${w}${hs?' ★':''}]</span> ${v}`;
    box.prepend(div);
    if(box.children.length > 5) box.removeChild(box.lastChild);
}

export function triggerDamageEffect() {
    const el = document.getElementById('damage-overlay');
    el.classList.add('hurt-effect');
    setTimeout(() => el.classList.remove('hurt-effect'), 200);
}

export function triggerFireEffect() {
    const ring = document.getElementById('crosshair-ring');
    ring.classList.remove('ring-fire');
    void ring.offsetWidth;
    ring.classList.add('ring-fire');
    setTimeout(() => ring.classList.remove('ring-fire'), 100);
    
    const ammoBox = document.getElementById('ammo-container');
    ammoBox.classList.remove('ammo-pulse');
    void ammoBox.offsetWidth;
    ammoBox.classList.add('ammo-pulse');
    setTimeout(() => ammoBox.classList.remove('ammo-pulse'), 100);
}

export function triggerReloadEffect() {
    const ammoBox = document.getElementById('ammo-container');
    ammoBox.classList.add('ammo-flash');
    setTimeout(() => ammoBox.classList.remove('ammo-flash'), 500);
}

export function generateShop(weapons, onBuy) {
    const content = document.getElementById('shop-content');
    content.innerHTML = '';
    weapons.forEach(w => {
        const item = document.createElement('div');
        item.className = 'shop-item';
        item.dataset.p = w.price;
        item.innerHTML = `<div style="color:#d4af37;font-weight:bold">${w.name}</div><div style="color:#aaa;font-size:12px">$${w.price}</div><div style="color:#888;font-size:11px">伤害:${w.damage} 射速:${w.rate}ms</div>`;
        item.addEventListener('click', () => onBuy(w));
        content.appendChild(item);
    });
}
