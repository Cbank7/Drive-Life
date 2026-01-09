// ================= 3D SCENE =================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 5000);
camera.position.set(0,15,25);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// LIGHTS
const sun = new THREE.DirectionalLight(0xffffff,1);
sun.position.set(100,200,100); scene.add(sun);
const ambient = new THREE.AmbientLight(0x888888); scene.add(ambient);

// GROUND
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000,4000), new THREE.MeshStandardMaterial({color:0x2e2e2e}));
ground.rotation.x = -Math.PI/2; scene.add(ground);

// ================= NPC CARS =================
let npcCars = [];
for(let i=0;i<50;i++){
    const npcCar = new THREE.Mesh(new THREE.BoxGeometry(2,1,4), new THREE.MeshStandardMaterial({color:Math.random()*0xffffff}));
    npcCar.position.set(Math.random()*400-200,0.5,Math.random()*400-200);
    scene.add(npcCar);
    npcCars.push(npcCar);
}

// ================= VEHICLES DATA =================
let vehicles = {
    "FalconGT": {speed:200, handling:80, price:50000, fuelCap:100, fuelConsumption:0.05},
    "FalconGT-Sport": {speed:220, handling:85, price:60000, fuelCap:90, fuelConsumption:0.06},
    "PoliceInterceptor": {speed:180, handling:75, price:40000, fuelCap:120, fuelConsumption:0.04},
    "FishingBoat": {speed:60, handling:50, price:25000, fuelCap:200, fuelConsumption:0.08}
};

// ================= SAVE DATA =================
let saveData = {
    money:25000,
    ownedCars:[],
    trailers:[],
    houses:[],
    cphone:null,
    settings:{dirtSystem:true},
    dailySpinLast:0,
    discounts:{car:0,gas:0}
};

// ================= ACTIVE CAR =================
let activeCar = null;
let carStatus = {locked:false, engineOn:false, mirrorsFolded:false, headlights:'off', leftBlinker:false, rightBlinker:false, hazard:false};

// ================= PLAYER =================
class Player{
    constructor(username, x=0, z=0){
        this.username=username;
        this.mesh=new THREE.Mesh(new THREE.BoxGeometry(1,2,1), new THREE.MeshStandardMaterial({color:0x00ffff}));
        this.mesh.position.set(x,1,z);
        scene.add(this.mesh);
        const div=document.createElement('div');
        div.className='username'; div.style.position='absolute'; div.style.color='white'; div.innerHTML=username;
        document.body.appendChild(div);
        this.label=div;
        this.inCar=false;
    }
    updateLabel(){
        if(this.inCar){this.label.style.display='none'; return;}
        const vector=new THREE.Vector3();
        vector.setFromMatrixPosition(this.mesh.matrixWorld);
        vector.project(camera);
        const x=(vector.x*0.5+0.5)*window.innerWidth;
        const y=(-vector.y*0.5+0.5)*window.innerHeight-20;
        this.label.style.left=x+'px';
        this.label.style.top=y+'px';
        this.label.style.display='block';
    }
}
let player = new Player("Player1");

// ================= KEYS =================
const keys={w:false,s:false,a:false,d:false};
document.addEventListener('keydown', (e)=>{
    if(e.key==='w') keys.w=true;
    if(e.key==='s') keys.s=true;
    if(e.key==='a') keys.a=true;
    if(e.key==='d') keys.d=true;
    if(e.key==='k'){carStatus.locked=!carStatus.locked; alert(carStatus.locked?'Car Locked':'Car Unlocked');}
    if(e.key==='e'){if(carStatus.locked){alert("Unlock first!"); return;} carStatus.engineOn=!carStatus.engineOn; alert(carStatus.engineOn?'Engine On':'Engine Off');}
    if(e.key==='m'){carStatus.mirrorsFolded=!carStatus.mirrorsFolded; if(activeCar){ const rotation=carStatus.mirrorsFolded?Math.PI/2:0; activeCar.mesh.children.forEach((c,i)=>{if(i>=4)c.rotation.y=rotation;});}}
    if(e.key==='h'){carStatus.hazard=!carStatus.hazard; alert(carStatus.hazard?'Hazards On':'Hazards Off');}
    if(e.key==='b'){carStatus.leftBlinker=!carStatus.leftBlinker;}
    if(e.key==='n'){carStatus.rightBlinker=!carStatus.rightBlinker;}
});

// ================= HUD =================
const hud=document.createElement('div');
hud.id="hud";
document.body.appendChild(hud);
function updateHUD(){
    if(!activeCar){hud.innerHTML="No car spawned"; return;}
    hud.innerHTML=`Speed: ${Math.abs(activeCar.velocity?.z*10||0).toFixed(0)} km/h | Fuel: ${activeCar.fuel?.toFixed(0)||0} | Headlights: ${carStatus.headlights} | L:${carStatus.leftBlinker?'On':'Off'} R:${carStatus.rightBlinker?'On':'Off'} H:${carStatus.hazard?'On':'Off'}`;
}

// ================= DAY/NIGHT CYCLE =================
let time=12; // 0-24 hours
function updateLighting(){
    const intensity=Math.cos(time/24*Math.PI*2)*0.8+0.2;
    sun.intensity=intensity;
    ambient.intensity=0.3+0.5*(1-intensity);
}

// ================= WEATHER =================
let weather='clear'; // clear, rain, fog, storm
function updateWeather(){
    if(weather==='fog'){scene.fog=new THREE.FogExp2(0xaaaaaa,0.01);}else{scene.fog=null;}
}

// ================= ANIMATION LOOP =================
function animate(){
    requestAnimationFrame(animate);
    player.updateLabel();
    updateHUD();
    time+=0.001; if(time>24) time=0;
    updateLighting();
    updateWeather();
    renderer.render(scene,camera);
}
animate();

// ================= FULL SYSTEM PLACEHOLDER =================
// 1. Dealer 3D preview, trims, rims, smoked lights, color wheel
// 2. Spawn/Sell cars
// 3. Trailers, inventory, fishing, sell fish
// 4. Carwash + dirtiness
// 5. CPhone + daily spin + codes
// 6. Houses, driveways, roommate system, secret mansion
// 7. Fuel consumption + speedometer updates
// 8. Vehicle physics (acceleration, braking, handling)
