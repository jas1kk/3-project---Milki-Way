import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js'; // Используем PointerLockControls для режима "полета"

// =============================================================
// 1. Настройка сцены
// =============================================================
const canvas = document.querySelector('#webgl-milkyway');
const scene = new THREE.Scene();

// Добавляем туман, чтобы отдаленные звезды плавно исчезали
scene.fog = new THREE.FogExp2(0x000000, 0.0008); // Черный туман, очень легкий

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
};

const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 2000);
camera.position.z = 0; // Начинаем в центре
scene.add(camera);

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// =============================================================
// 2. Управление камерой (режим "полета")
// =============================================================
const controls = new PointerLockControls(camera, document.body); // Привязываем к body
scene.add(controls.getObject()); // controls.getObject() возвращает камеру

const blocker = document.getElementById('blocker'); // UI элемент (можно добавить в HTML)
const instructions = document.getElementById('instructions'); // UI элемент

// Если нет UI элементов, просто привязываемся к клику по канвасу
canvas.addEventListener('click', () => {
    controls.lock();
});

// Добавляем движение:
let moveForward = false;
let moveBackward = false;
let moveLeft = false;
let moveRight = false;

const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const speed = 100.0; // Скорость полета

document.addEventListener('keydown', (event) => {
    switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
            moveForward = true;
            break;
        case 'KeyA':
        case 'ArrowLeft':
            moveLeft = true;
            break;
        case 'KeyS':
        case 'ArrowDown':
            moveBackward = true;
            break;
        case 'KeyD':
        case 'ArrowRight':
            moveRight = true;
            break;
    }
});

document.addEventListener('keyup', (event) => {
    switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
            moveForward = false;
            break;
        case 'KeyA':
        case 'ArrowLeft':
            moveLeft = false;
            break;
        case 'KeyS':
        case 'ArrowDown':
            moveBackward = false;
            break;
        case 'KeyD':
        case 'ArrowRight':
            moveRight = false;
            break;
    }
});


// =============================================================
// 3. Создание Млечного Пути
// =============================================================
const textureLoader = new THREE.TextureLoader();

// --- Частицы (звезды) ---
const starGeometry = new THREE.BufferGeometry();
const starCount = 50000; // Много звезд!
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3); // Для разных цветов звезд

for(let i=0; i<starCount*3; i++) {
    // Случайно распределяем звезды в большом объеме
    starPositions[i] = (Math.random() - 0.5) * 2000; 

    // Случайные цвета (от белого до желтого/синего)
    starColors[i] = Math.random(); 
}
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starMaterial = new THREE.PointsMaterial({
    size: 0.5,
    vertexColors: true, // Использовать цвета из атрибута 'color'
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending // Звезды будут светиться, накладываясь друг на друга
});
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);


// --- Объемные слои Млечного Пути (текстурированные плоскости) ---
// Используем несколько плоскостей с прозрачными текстурами, чтобы создать иллюзию объема
const milkyWayTextures = [
    textureLoader.load('https://upload.wikimedia.org/wikipedia/commons/e/e0/Milky_Way_Dust_A_2000.png'), // Пример текстуры, можно найти и лучше
    textureLoader.load('https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Milky_Way_Map.svg/2000px-Milky_Way_Map.svg.png') // Другая текстура
];

// Функция для создания слоя галактики
const createGalaxyLayer = (texture, size, rotationX, rotationY, positionZ, opacity) => {
    const geometry = new THREE.PlaneGeometry(size, size);
    const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: opacity,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending // Для свечения
    });
    const plane = new THREE.Mesh(geometry, material);
    plane.rotation.x = rotationX;
    plane.rotation.y = rotationY;
    plane.position.z = positionZ;
    scene.add(plane);
    return plane;
};

// Создаем несколько слоев Млечного Пути
const galaxyLayers = [];
galaxyLayers.push(createGalaxyLayer(milkyWayTextures[0], 1000, 0, 0, 0, 0.7)); // Основной слой
galaxyLayers.push(createGalaxyLayer(milkyWayTextures[1], 1200, Math.PI / 4, Math.PI / 8, -200, 0.5)); // Под углом
galaxyLayers.push(createGalaxyLayer(milkyWayTextures[0], 800, -Math.PI / 6, -Math.PI / 10, 150, 0.6)); // Другой угол

// Добавляем несколько светящихся туманностей (просто яркие сферы)
const addNebula = (x, y, z, color, radius) => {
    const geo = new THREE.SphereGeometry(radius, 32, 32);
    const mat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending
    });
    const nebula = new THREE.Mesh(geo, mat);
    nebula.position.set(x, y, z);
    scene.add(nebula);
    return nebula;
};

addNebula(300, 100, -500, 0xff00ff, 80); // Фиолетовая
addNebula(-400, -200, 300, 0x00ffff, 100); // Голубая
addNebula(100, -300, 800, 0xffaa00, 60); // Оранжевая


// =============================================================
// 4. Анимация (Loop)
// =============================================================
const clock = new THREE.Clock();
let prevTime = performance.now();

const animate = () => {
    requestAnimationFrame(animate);

    const time = performance.now();
    const delta = (time - prevTime) / 1000; // Время между кадрами в секундах

    if (controls.isLocked) {
        velocity.x -= velocity.x * 10.0 * delta; // Затухание движения
        velocity.z -= velocity.z * 10.0 * delta;
        
        // Вперед/назад
        direction.z = Number(moveForward) - Number(moveBackward);
        // Влево/вправо
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize(); // Убеждаемся, что диагональное движение не быстрее

        if (moveForward || moveBackward) velocity.z -= direction.z * speed * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * speed * delta;

        // Применяем движение к камере
        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta); // Инвертируем, т.к. Three.js смотрит по -Z
    }

    prevTime = time;

    renderer.render(scene, camera);
};

animate();

// =============================================================
// 5. Ресайз
// =============================================================
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;

    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});