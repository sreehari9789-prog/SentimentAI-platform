/**
 * Three.js 3D Effects
 * Creates advanced 3D backgrounds
 */

class ThreeDEffects {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.ring = null;
        this.ring2 = null;
        this.sphere = null;
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.init();
        this.createParticles();
        this.animate();
        this.addEventListeners();
    }
    
    init() {
        const canvas = document.getElementById('bgCanvas');
        if (!canvas) return;
        
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0f);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 30;
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
    }
    
    createParticles() {
        const geometry = new THREE.BufferGeometry();
        const count = 2000;
        
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        
        for (let i = 0; i < count * 3; i += 3) {
            // Positions
            positions[i] = (Math.random() - 0.5) * 100;
            positions[i + 1] = (Math.random() - 0.5) * 100;
            positions[i + 2] = (Math.random() - 0.5) * 100;
            
            // Colors
            const color = new THREE.Color().setHSL(
                0.6 + Math.random() * 0.2,
                0.8,
                0.5 + Math.random() * 0.3
            );
            
            colors[i] = color.r;
            colors[i + 1] = color.g;
            colors[i + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.15,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        
        // Add central glowing sphere
        const sphereGeometry = new THREE.SphereGeometry(2, 32, 32);
        const sphereMaterial = new THREE.MeshBasicMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.1
        });
        this.sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        this.scene.add(this.sphere);
        
        // Add orbiting rings
        const ringGeometry = new THREE.TorusGeometry(5, 0.1, 16, 100);
        const ringMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x8b5cf6, 
            transparent: true, 
            opacity: 0.2 
        });
        
        this.ring = new THREE.Mesh(ringGeometry, ringMaterial);
        this.ring.rotation.x = Math.PI / 2;
        this.scene.add(this.ring);
        
        this.ring2 = new THREE.Mesh(ringGeometry, ringMaterial);
        this.ring2.rotation.z = Math.PI / 2;
        this.scene.add(this.ring2);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        if (this.particles) {
            this.particles.rotation.y += 0.0002;
            this.particles.rotation.x += 0.0001;
        }
        
        if (this.ring) {
            this.ring.rotation.z += 0.005;
            this.ring.rotation.x += 0.002;
        }
        
        if (this.ring2) {
            this.ring2.rotation.y += 0.003;
            this.ring2.rotation.x += 0.001;
        }
        
        if (this.sphere) {
            const time = Date.now() * 0.001;
            this.sphere.scale.setScalar(1 + Math.sin(time) * 0.1);
        }
        
        // Mouse interaction
        if (this.particles) {
            this.particles.rotation.y += this.mouseX * 0.0001;
            this.particles.rotation.x += this.mouseY * 0.0001;
        }
        
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
    
    addEventListeners() {
        window.addEventListener('resize', () => {
            if (this.camera && this.renderer) {
                this.camera.aspect = window.innerWidth / window.innerHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(window.innerWidth, window.innerHeight);
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
        });
    }
}

// Initialize Three.js effects
document.addEventListener('DOMContentLoaded', () => {
    new ThreeDEffects();
});