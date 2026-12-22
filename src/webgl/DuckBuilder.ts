import * as THREE from 'three';

/**
 * Builds the signature Patossaurus geometric golden rubber duck artifact.
 * "<!-- You opened the source code. So you deserve to know: the duck has no name. It's just a duck. -->"
 */
export function createGoldenDuck(): THREE.Group {
  const duck = new THREE.Group();
  duck.name = 'patossaurus-duck';

  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFC83D'),
    emissive: new THREE.Color('#FF8A1F'),
    emissiveIntensity: 0.28,
    roughness: 0.25,
    metalness: 0.45,
    flatShading: true
  });

  const beakMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FF6B1A'),
    emissive: new THREE.Color('#FF4D00'),
    emissiveIntensity: 0.2,
    roughness: 0.35,
    metalness: 0.2,
    flatShading: true
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0E0A10'),
    roughness: 0.1,
    metalness: 0.8
  });

  // Sculpted low-poly body
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), goldMat);
  body.scale.set(1.25, 0.82, 0.92);
  body.position.set(0, 0, 0);
  body.userData.isDuck = true;
  duck.add(body);

  // Tail tuft
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 4), goldMat);
  tail.rotation.z = Math.PI * 0.36;
  tail.position.set(-0.33, 0.1, 0);
  tail.userData.isDuck = true;
  duck.add(tail);

  // Wings
  const wingGeo = new THREE.BoxGeometry(0.24, 0.13, 0.06);
  const leftWing = new THREE.Mesh(wingGeo, goldMat);
  leftWing.position.set(-0.02, 0.02, 0.24);
  leftWing.rotation.y = 0.18;
  leftWing.userData.isDuck = true;
  duck.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeo, goldMat);
  rightWing.position.set(-0.02, 0.02, -0.24);
  rightWing.rotation.y = -0.18;
  rightWing.userData.isDuck = true;
  duck.add(rightWing);

  // Head
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 1), goldMat);
  head.position.set(0.24, 0.24, 0);
  head.userData.isDuck = true;
  duck.add(head);

  // Beak
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, 0.13), beakMat);
  beak.position.set(0.42, 0.21, 0);
  beak.userData.isDuck = true;
  duck.add(beak);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.032, 8, 8);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(0.34, 0.29, 0.12);
  duck.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.34, 0.29, -0.12);
  duck.add(rightEye);

  // Subtle holographic halo ring around duck
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.008, 8, 48),
    new THREE.MeshBasicMaterial({
      color: '#FFC83D',
      transparent: true,
      opacity: 0.45
    })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = -0.14;
  duck.add(halo);

  return duck;
}
