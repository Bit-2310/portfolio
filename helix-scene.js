import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";

const canvas = document.getElementById("hero-helix");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const shaderNoise = window.helixNoise || "float snoise(vec3 v){ return 0.0; }";
const helixShaderUniforms = {
  helixTime: { value: 0 }
};
const mu = THREE.MathUtils;

const makeWhiteHelixMaterial = ({ opacity, emissiveIntensity, roughness, metalness, appearance = false }) => {
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity,
    roughness,
    metalness,
    transparent: true,
    opacity
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.helixTime = helixShaderUniforms.helixTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float helixTime;
${appearance ? "attribute vec2 appearance;" : ""}
varying vec3 vHelixWorld;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
${appearance ? `float helixDelay = appearance.x;
float helixDuration = appearance.y;
float helixArrival = smoothstep(helixDelay, helixDelay + helixDuration, helixTime);
transformed *= helixArrival;` : ""}`
      )
      .replace(
        "#include <project_vertex>",
        `#ifdef USE_INSTANCING
  vHelixWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vHelixWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
#include <project_vertex>`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float helixTime;
varying vec3 vHelixWorld;
${shaderNoise}`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float helixNoiseValue = snoise(vHelixWorld * 0.72 + vec3(helixTime * 0.18, helixTime * 0.08, helixTime * 0.12));
float helixSheen = smoothstep(-0.42, 0.68, helixNoiseValue);
diffuseColor.rgb = vec3(1.0);
diffuseColor.a *= mix(0.74, 1.0, helixSheen);`
      );
  };

  return material;
};

if (canvas && !reduceMotion) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setClearColor(0xffffff, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0.85, 0.22, 0.54).setLength(9.5);
  camera.position.add(new THREE.Vector3(0, 0.35, 0));
  camera.lookAt(0, 0.5, 0);

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.9);
  keyLight.position.set(2, 4, 6);
  fillLight.position.set(-4, -1, 3);
  scene.add(ambientLight, keyLight, fillLight);

  class BinaryHelix {
    constructor() {
      this.len = 15;
      this.width = 3;
      this.hWidth = this.width * 0.5;
      this.segs = 15;
      this.objectCount = window.innerWidth < 640 ? 1500 : 2600;
      this.proxy = Array.from({ length: this.objectCount }, () => new THREE.Object3D());
      this.axis = new THREE.Vector3(1, 0, 0);
      this.simplex = new SimplexNoise();
      this.v = new THREE.Vector3();

      this.mesh = new THREE.InstancedMesh(
        new RoundedBoxGeometry(1, 1, 1, 3, 0.2),
        makeWhiteHelixMaterial({
          opacity: 0.98,
          emissiveIntensity: 0.2,
          roughness: 0.6,
          metalness: 0.55,
          appearance: true
        }),
        this.objectCount
      );

      this.curves = this.createSkeleton();
      this.mesh.geometry.setAttribute("appearance", this.createAppearanceAttribute());
      this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.mesh.frustumCulled = false;
      this.mesh.rotation.set(-0.08, 0.24, -0.06);
      this.mesh.position.set(-0.2, 0.2, 0);
      this.seedInstances();
      this.update(0);
    }

    createSkeleton() {
      const hLen = this.len * 0.5;
      const curves = new THREE.CurvePath();

      [-1, 1].forEach((side) => {
        curves.add(
          new THREE.LineCurve3(
            new THREE.Vector3(-hLen, this.hWidth * side, 0),
            new THREE.Vector3(hLen, this.hWidth * side, 0)
          )
        );
      });

      for (let index = 0; index < this.segs; index += 1) {
        const startX = -(this.segs - 1) * 0.5;
        const segmentRatio = this.len / this.segs;
        const x = (startX + index) * segmentRatio;

        curves.add(
          new THREE.LineCurve3(
            new THREE.Vector3(x, -this.hWidth, 0),
            new THREE.Vector3(x, this.hWidth, 0)
          )
        );
      }

      return curves;
    }

    createAppearanceAttribute() {
      const values = new Float32Array(this.objectCount * 2);

      for (let index = 0; index < this.objectCount; index += 1) {
        values[index * 2] = Math.random() * 2.8 + 0.18;
        values[index * 2 + 1] = Math.random() * 0.55 + 0.45;
      }

      return new THREE.InstancedBufferAttribute(values, 2);
    }

    seedInstances() {
      this.proxy.forEach((proxy) => {
        this.curves.getPoint(Math.random(), proxy.position);

        const posInit = proxy.position.clone();
        const strandWeight = mu.smoothstep(Math.abs(proxy.position.y), this.hWidth * 0.16, this.hWidth * 0.76);
        const rungWeight = 1 - Math.min(Math.abs(proxy.position.y) / this.hWidth, 1);
        const scale = 0.11 + strandWeight * 0.18 + rungWeight * 0.065;

        proxy.position.applyAxisAngle(this.axis, proxy.position.x * Math.PI * 2 * 0.1);
        proxy.scale.setScalar(scale);
        proxy.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2);
        proxy.userData = {
          posInit,
          scaInit: proxy.scale.clone(),
          rotInit: proxy.rotation.clone(),
          rotSpeed: new THREE.Euler(
            ((Math.random() - 0.5) * 0.5) * Math.PI,
            ((Math.random() - 0.5) * 0.34) * Math.PI,
            ((Math.random() - 0.5) * 0.34) * Math.PI
          )
        };
      });
    }

    update(time) {
      this.proxy.forEach((proxy, index) => {
        const { posInit, rotInit, rotSpeed, scaInit } = proxy.userData;
        const twist = posInit.x * Math.PI * 2 * 0.1 + time * 0.34;

        proxy.position.copy(posInit).applyAxisAngle(this.axis, twist);
        proxy.rotation.copy(rotInit);
        proxy.rotation.x += time * rotSpeed.x * Math.sign(rotSpeed.x || 1);
        proxy.rotation.y += time * rotSpeed.y * 0.26;

        this.v.copy(posInit).multiplyScalar(10).add(proxy.position);
        const pulse = this.simplex.noise4d(this.v.x, this.v.y, this.v.z, time * 0.5) * 0.5 + 0.5;
        proxy.scale.copy(scaInit).multiplyScalar(0.88).addScalar((pulse ** 4) * 0.11);
        proxy.updateMatrix();
        this.mesh.setMatrixAt(index, proxy.matrix);
      });

      this.mesh.instanceMatrix.needsUpdate = true;
      this.mesh.rotation.x = time * Math.PI * 2 * 0.0075 - 0.08;
      this.mesh.rotation.y = Math.sin(time * 0.2) * 0.16 + 0.24;
      this.mesh.rotation.z = Math.sin(time * 0.14) * 0.08 - 0.06;
    }
  }

  class Curl {
    constructor() {
      this.noise = new SimplexNoise();
      this.eps = 0.1;
      this.v = new THREE.Vector3();
      this.epsX = new THREE.Vector3(this.eps, 0, 0);
      this.epsY = new THREE.Vector3(0, this.eps, 0);
      this.epsZ = new THREE.Vector3(0, 0, this.eps);
      this.ng0 = new THREE.Vector3();
      this.ng1 = new THREE.Vector3();
    }

    get3d(p, target = new THREE.Vector3()) {
      const n = this.noise;
      const dx = n.noise3d(...this.v.copy(p).add(this.epsX)) - n.noise3d(...this.v.copy(p).sub(this.epsX));
      const dy = n.noise3d(...this.v.copy(p).add(this.epsY)) - n.noise3d(...this.v.copy(p).sub(this.epsY));
      const dz = n.noise3d(...this.v.copy(p).add(this.epsZ)) - n.noise3d(...this.v.copy(p).sub(this.epsZ));
      this.ng0.set(dx, dy, dz).divideScalar(2 / this.eps);

      const dx2 =
        n.noise3d(...this.v.copy(p).addScalar(1008.5).add(this.epsX)) -
        n.noise3d(...this.v.copy(p).addScalar(1008.5).sub(this.epsX));
      const dy2 =
        n.noise3d(...this.v.copy(p).addScalar(1008.5).add(this.epsY)) -
        n.noise3d(...this.v.copy(p).addScalar(1008.5).sub(this.epsY));
      const dz2 =
        n.noise3d(...this.v.copy(p).addScalar(1008.5).add(this.epsZ)) -
        n.noise3d(...this.v.copy(p).addScalar(1008.5).sub(this.epsZ));
      this.ng1.set(dx2, dy2, dz2).divideScalar(2 / this.eps);

      return target.crossVectors(this.ng0, this.ng1).normalize();
    }
  }

  class CurlElements {
    constructor(baseObject, amount = 220) {
      this.baseObject = baseObject;
      this.mesh = new THREE.InstancedMesh(
        new THREE.IcosahedronGeometry(1, 0),
        makeWhiteHelixMaterial({
          opacity: 0.72,
          emissiveIntensity: 0.22,
          roughness: 0.62,
          metalness: 0.28
        }),
        amount
      );

      this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.proxy = Array.from({ length: amount }, () => new THREE.Object3D());
      this.animation = this.proxy.map(() => ({
        objID: -1,
        objPos: new THREE.Vector3(),
        delay: 0,
        duration: 0,
        time: 0
      }));
      this.curl = new Curl();
      this.curlRatio = 0.5;
      this.v = new THREE.Vector3();
      this.temp = new THREE.Vector3();
      this.animation.forEach((_, index) => this.setAnimation(index));
    }

    setAnimation(animationID) {
      const animation = this.animation[animationID];
      const id = Math.floor(Math.random() * this.baseObject.proxy.length);
      const baseProxy = this.baseObject.proxy[id];
      const proxy = this.proxy[animationID];

      animation.objID = id;
      animation.objPos.copy(baseProxy.position);
      animation.delay = Math.random() * 2;
      animation.duration = Math.random() + 1;
      animation.time = 0;
      proxy.position.copy(animation.objPos);
      proxy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      proxy.scale.setScalar(Number.EPSILON);
    }

    update(dt) {
      this.animation.forEach((animation, index) => {
        animation.time += dt * this.curlRatio;

        if (animation.time > animation.delay + animation.duration) {
          this.setAnimation(index);
        }

        const limit = animation.delay + animation.duration;
        const ratio = THREE.MathUtils.clamp(
          THREE.MathUtils.mapLinear(animation.time, animation.delay, limit, 0, 1),
          0,
          1
        );
        const scale = THREE.MathUtils.smoothstep(ratio, 0, 0.1) - THREE.MathUtils.smoothstep(ratio, 0.1, 1);
        const proxy = this.proxy[index];

        proxy.scale.setScalar(Math.max(scale * 0.055, Number.EPSILON));
        this.curl.get3d(this.temp.copy(proxy.position).multiplyScalar(0.5), this.v);
        proxy.position.addScaledVector(this.v, dt * 0.5);
        proxy.updateMatrix();
        this.mesh.setMatrixAt(index, proxy.matrix);
      });

      this.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  const binaryHelix = new BinaryHelix();
  const curlElements = new CurlElements(binaryHelix);
  const clock = new THREE.Clock();
  const hero = document.querySelector(".hero");
  let heroVisible = true;
  let helixRunning = false;

  scene.add(binaryHelix.mesh);
  binaryHelix.mesh.add(curlElements.mesh);
  document.documentElement.classList.add("has-helix-canvas");

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  };

  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.033);
    const time = clock.elapsedTime;

    helixShaderUniforms.helixTime.value = time;
    binaryHelix.update(time);
    curlElements.update(dt);
    renderer.render(scene, camera);
  };

  const setHelixRunning = (shouldRun) => {
    document.documentElement.classList.toggle("hero-animation-paused", !shouldRun);

    if (shouldRun === helixRunning) return;
    helixRunning = shouldRun;

    if (shouldRun) {
      clock.getDelta();
      renderer.setAnimationLoop(frame);
      return;
    }

    renderer.setAnimationLoop(null);
  };

  window.addEventListener("resize", resize);
  resize();

  if ("IntersectionObserver" in window && hero) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        heroVisible = entry.isIntersecting;
        setHelixRunning(heroVisible && !document.hidden);
      },
      { threshold: 0.05 }
    );

    heroObserver.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    setHelixRunning(heroVisible && !document.hidden);
  });

  setHelixRunning(true);
}
