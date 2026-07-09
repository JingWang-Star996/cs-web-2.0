// 游戏配置常量
export const MAP_SIZE = 120;
export const PLAYER_SPEED = 13;
export const WIN_SCORE = 500;
export const BOT_COUNT = 15;

export const KNIFE = { 
    name: 'Tactical Knife', 
    price: 0, 
    damage: 40, 
    rate: 500, 
    auto: false, 
    clip: 0, 
    res: 0, 
    reload: 0, 
    type: 'knife' 
};

export const WEAPONS = [
    { name: 'Glock-18',  price: 200,   damage: 18, rate: 350, auto: false, clip: 20, res: 120, reload: 2000, type: 'pistol' },
    { name: 'Deagle',    price: 700,   damage: 60, rate: 500, auto: false, clip: 7,  res: 35,  reload: 2500, type: 'pistol' },
    { name: 'AK-47',     price: 2700,  damage: 36, rate: 110, auto: true,  clip: 30, res: 90,  reload: 2500, type: 'rifle' },
    { name: 'M4A4',      price: 3100,  damage: 33, rate: 100, auto: true,  clip: 30, res: 90,  reload: 3000, type: 'rifle' },
    { name: 'AUG',       price: 3300,  damage: 32, rate: 100, auto: true,  clip: 30, res: 90,  reload: 3300, type: 'rifle', zoom: 'simple' },
    { name: 'SG 553',    price: 3000,  damage: 35, rate: 110, auto: true,  clip: 30, res: 90,  reload: 3000, type: 'rifle', zoom: 'simple' },
    { name: 'AWP',       price: 4750,  damage: 115,rate: 1400,auto: false, clip: 10, res: 30,  reload: 3600, type: 'sniper', zoom: 'scope' }
];
