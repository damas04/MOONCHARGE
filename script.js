import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// ==============================
// 🎬 THREE SETUP
// ==============================

const scene = new THREE.Scene();
scene.background = null;

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);

const container = document.getElementById('canvas-container');
if (container) {
    container.appendChild(renderer.domElement);
}

// LIGHTS
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 2);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

const backLight = new THREE.PointLight(0x4466ff, 1);
backLight.position.set(-3, 2, -5);
scene.add(backLight);

// ==============================
// 🌕 LOAD MOON
// ==============================

let moon = null;
const loader = new GLTFLoader();

loader.load('assets/moon.glb', (gltf) => {
    moon = gltf.scene;
    moon.scale.set(5.5, 4, 5.5);
    moon.position.set(0, -40, -30);
    scene.add(moon);
    setupScrollAnimation();
}, undefined, (error) => {
    console.error('Error loading moon:', error);
});

camera.position.z = 1;

function animate() {
    requestAnimationFrame(animate);
    
    if (moon) {
        moon.rotation.y += 0.001;
        moon.rotation.x = Math.sin(Date.now() * 0.0003) * 0.05;
    }
    
    renderer.render(scene, camera);
}
animate();

// ==============================
// 🎬 INTRO ANIMATIONS
// ==============================

gsap.from(".main-header", {
    y: -50,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    delay: 0.2
});

gsap.from(".central-title, .central-title2", {
    scale: 1.2,
    opacity: 0,
    duration: 1.5,
    ease: "power4.out",
    delay: 0.5
});

gsap.from(".bottle", {
    y: 200,
    opacity: 0,
    duration: 2,
    ease: "elastic.out(1, 0.6)",
    delay: 1
});

gsap.from(".hero-bottom-row", {
    y: 50,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
    delay: 1.5
});

// Floating animation
gsap.to(".bottle", {
    y: 20,
    duration: 3,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
    delay: 2.5
});

// ==============================
// 🔥 GENERATE BOTOL DI SECTION 2 (TANPA BOTOL BIRU) - DENGAN STRUKTUR 2 KIRI & 2 KANAN
// ==============================

function generateBottlesInSection2() {
    const bottleRow = document.getElementById('bottleRow');
    if (!bottleRow) return;
    
    // CEK APAKAH SUDAH ADA BOTOL
    if (bottleRow.children.length > 0) {
        console.log('Botol sudah ada, skip generate');
        return;
    }
    
    // Kosongkan dulu (untuk jaga-jaga)
    bottleRow.innerHTML = '';
    
    // Daftar botol untuk kiri dan kanan
    // Urutan: Hijau, Orange di KIRI | Pink, Ungu di KANAN
    const leftBottles = [
        { src: 'assets/botol-hijau.png', alt: 'Green Bottle' },
        { src: 'assets/botol-orange.png', alt: 'Orange Bottle' }
    ];
    
    const rightBottles = [
        { src: 'assets/botol-pink.png', alt: 'Pink Bottle' },
        { src: 'assets/botol-ungu.png', alt: 'Purple Bottle' }
    ];
    
    // Buat grup kiri
    const leftGroup = document.createElement('div');
    leftGroup.className = 'bottle-group left-group';
    
    leftBottles.forEach(bottle => {
        const img = document.createElement('img');
        img.src = bottle.src;
        img.alt = bottle.alt;
        leftGroup.appendChild(img);
    });
    
    // Buat grup kanan
    const rightGroup = document.createElement('div');
    rightGroup.className = 'bottle-group right-group';
    
    rightBottles.forEach(bottle => {
        const img = document.createElement('img');
        img.src = bottle.src;
        img.alt = bottle.alt;
        rightGroup.appendChild(img);
    });
    
    // Buat elemen pemisah (jarak)
    const separator = document.createElement('div');
    separator.className = 'bottle-separator';
    
    // Masukkan ke dalam bottleRow: Kiri - Pemisah - Kanan
    bottleRow.appendChild(leftGroup);
    bottleRow.appendChild(separator);
    bottleRow.appendChild(rightGroup);
}

// ==============================
// 🔥 SCROLL ANIMATION - DIPERBAIKI (Botol Biru TIDAK MENUTUPI SECTION 2)
// ==============================

function setupScrollAnimation() {
    if (!moon) return;
    
    // Generate botol di section 2 (tanpa botol biru)
    generateBottlesInSection2();
    
    // ======================
    // ANIMASI SCROLL YANG DIPERBAIKI (Botol Biru TIDAK MENUTUPI SECTION 2)
    // ======================
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: 1,
            invalidateOnRefresh: true
        }
    });
    
    // Animasi moon: tetap halus
    tl.to(moon.position, {
        y: -10,
        ease: "none",
        duration: 1
    }, 0);
    
    // PERBAIKAN: Animasi botol biru lebih subtle
    // HANYA mengecilkan sedikit dan turun sedikit, TIDAK bergerak turun jauh sampai nutupin section 2
    tl.to(".bottle-wrapper", {
        y: window.innerHeight - 130,
        rotation: 0,
        ease: "none",
        rotation: -10,
        scale: 0.6,
        duration: 1
    }, 0);
    
    // ======================
    // ANIMASI BOTOL SECTION 2 (SEJAJAR SEMUA DENGAN POSISI YANG SAMA)
    // ======================
    
    // Ambil semua img di dalam bottle-group (bukan langsung di bottle-row)
    const getBottles = () => {
        return document.querySelectorAll('#bottleRow .bottle-group img');
    };
    
    // Animasi container muncul
    gsap.to(".bottle-row", {
        scrollTrigger: {
            trigger: ".second-section",
            start: "top 65%",
            once: true
        },
        opacity: 1,
        duration: 0.5
    });
    
    // Animasi SEMUA BOTOL muncul sejajar dengan posisi yang sama
    gsap.to(getBottles(), {
        scrollTrigger: {
            trigger: ".second-section",
            start: "top 70%",
            once: true,
            onRefresh: () => {
                return getBottles();
            }
        },
        y: 0,
        opacity: 1,
        scale: 1,
        stagger: {
            each: 0.12,
            from: "start"
        },
        duration: 0.8,
        ease: "back.out(0.7)"
    });
}

// ==============================
// 🖱️ HEADER SCROLL BUTTON
// ==============================

document.querySelectorAll("[data-target]").forEach(btn => {
    btn.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute("data-target");
        const target = document.getElementById(targetId);
        if (target) {
            target.scrollIntoView({ behavior: "smooth" });
        }
    });
});

// ==============================
// 📱 RESIZE HANDLER
// ==============================

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    ScrollTrigger.refresh();
});

// Trigger refresh after load
window.addEventListener('load', () => {
    ScrollTrigger.refresh();
});

// ========================================
// 🎠 PRODUCT SLIDER FULLSIZE
// ========================================

const products = [
    {
        id: 0,
        name: "Lunar Blue",
        description: "Hydration amplified by the full moon's energy. Infused with blue sapphire frequency for clarity and intuition.",
        bottle: "assets/botol-biru2.png",
        thumbnail: "assets/botol-biru2.png",
        bgGradient: "linear-gradient(135deg, #0B3B60 0%, #1B4F8A 50%, #2A6DA8 100%)"
    },
    {
        id: 1,
        name: "Emerald Green",
        description: "Energized with emerald vibrations for healing, growth, and emotional balance.",
        bottle: "assets/botol-hijau.png",
        thumbnail: "assets/botol-hijau.png",
        bgGradient: "linear-gradient(135deg, #0F4C3A 0%, #1B6B4A 50%, #2E8B57 100%)"
    },
    {
        id: 2,
        name: "Sunset Orange",
        description: "Warmed by solar energy and carnelian stones. Ignites creativity, passion, and inner fire.",
        bottle: "assets/botol-orange.png",
        thumbnail: "assets/botol-orange.png",
        bgGradient: "linear-gradient(135deg, #E65100 0%, #FF6F00 50%, #FF9800 100%)"
    },
    {
        id: 3,
        name: "Rose Quartz",
        description: "Infused with rose quartz energy. Opens the heart chakra for love, compassion, and emotional healing.",
        bottle: "assets/botol-pink.png",
        thumbnail: "assets/botol-pink.png",
        bgGradient: "linear-gradient(135deg, #7B1FA2 0%, #C2185B 50%, #F06292 100%)"
    },
    {
        id: 4,
        name: "Amethyst Purple",
        description: "Charged under the full moon with amethyst crystals. Enhances spiritual awareness and intuition.",
        bottle: "assets/botol-ungu.png",
        thumbnail: "assets/botol-ungu.png",
        bgGradient: "linear-gradient(135deg, #311B92 0%, #4527A0 50%, #651FFF 100%)"
    },
    {
        id: 5,
        name: "Golden Ray",
        description: "Infused with golden citrine energy. Attracts abundance, success, and personal power.",
        bottle: "assets/botol-orange.png",
        thumbnail: "assets/botol-orange.png",
        bgGradient: "linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)"
    }
];

let currentSlide = 0;
let autoSlideInterval;
let isTransitioning = false;

const sliderBg = document.getElementById('sliderBg');
const productTitle = document.getElementById('productTitle');
const productDescription = document.getElementById('productDescription');
const productBottle = document.getElementById('productBottle');
const thumbnailsContainer = document.getElementById('sliderThumbnails');
const dotsContainer = document.getElementById('sliderDots');
const prevBtn = document.getElementById('prevSlide');
const nextBtn = document.getElementById('nextSlide');

function updateSlideContent(slideIndex) {
    if (isTransitioning) return;
    
    const product = products[slideIndex];
    if (!product) return;
    
    isTransitioning = true;
    
    // Update background
    sliderBg.style.background = product.bgGradient;
    
    // Fade out animations
    const textElements = [productTitle, productDescription];
    textElements.forEach(el => {
        el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
    });
    
    productBottle.style.transition = 'opacity 0.3s ease, transform 0.4s ease';
    productBottle.style.opacity = '0';
    productBottle.style.transform = 'scale(0.7) rotate(-5deg)';
    
    setTimeout(() => {
        // Update content
        productTitle.textContent = product.name;
        productDescription.textContent = product.description;
        productBottle.src = product.bottle;
        
        // Fade in
        textElements.forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        });
        
        productBottle.style.opacity = '1';
        productBottle.style.transform = 'scale(1) rotate(0deg)';
        
        // Update thumbnails
        document.querySelectorAll('.thumbnail-item').forEach((thumb, idx) => {
            thumb.classList.toggle('active', idx === slideIndex);
        });
        
        // Update dots
        document.querySelectorAll('.dot').forEach((dot, idx) => {
            dot.classList.toggle('active', idx === slideIndex);
        });
        
        isTransitioning = false;
    }, 300);
}

function generateThumbnails() {
    if (!thumbnailsContainer) return;
    thumbnailsContainer.innerHTML = '';
    products.forEach((product, index) => {
        const thumb = document.createElement('div');
        thumb.className = `thumbnail-item ${index === currentSlide ? 'active' : ''}`;
        thumb.innerHTML = `<img src="${product.thumbnail}" alt="${product.name}">`;
        thumb.addEventListener('click', () => {
            if (index !== currentSlide && !isTransitioning) {
                currentSlide = index;
                updateSlideContent(currentSlide);
                resetAutoSlide();
            }
        });
        thumbnailsContainer.appendChild(thumb);
    });
}

function generateDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    products.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = `dot ${index === currentSlide ? 'active' : ''}`;
        dot.addEventListener('click', () => {
            if (index !== currentSlide && !isTransitioning) {
                currentSlide = index;
                updateSlideContent(currentSlide);
                resetAutoSlide();
            }
        });
        dotsContainer.appendChild(dot);
    });
}

function nextSlide() {
    if (isTransitioning) return;
    currentSlide = (currentSlide + 1) % products.length;
    updateSlideContent(currentSlide);
    resetAutoSlide();
}

function prevSlide() {
    if (isTransitioning) return;
    currentSlide = (currentSlide - 1 + products.length) % products.length;
    updateSlideContent(currentSlide);
    resetAutoSlide();
}

function startAutoSlide() {
    autoSlideInterval = setInterval(() => {
        if (!isTransitioning) {
            nextSlide();
        }
    }, 5000);
}

function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
}

function stopAutoSlide() {
    clearInterval(autoSlideInterval);
}

function initSlider() {
    if (!document.getElementById('product-slider')) return;
    
    generateThumbnails();
    generateDots();
    
    if (sliderBg) sliderBg.style.background = products[0].bgGradient;
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    
    const sliderSection = document.querySelector('.product-slider-section');
    if (sliderSection) {
        sliderSection.addEventListener('mouseenter', stopAutoSlide);
        sliderSection.addEventListener('mouseleave', startAutoSlide);
    }
    
    startAutoSlide();
}

// Start slider when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSlider);
} else {
    initSlider();
}