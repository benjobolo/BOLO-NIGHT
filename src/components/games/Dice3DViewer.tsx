import React, { useRef, useEffect, useState } from 'react';
import { TouchableWithoutFeedback, View, Text } from 'react-native';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';
import { Asset } from 'expo-asset';
//@ts-ignore
import { GLTFLoader } from '../../three/GLTFLoader';
import { ExpoWebGLRenderingContext } from 'expo-gl';

export default function Dice3DViewer() {
  const requestRef = useRef<number | null>(null);
  const diceRefs = useRef<THREE.Object3D[]>([]);
  const isRolling = useRef(false);
  const [score, setScore] = useState("");
  const renderer = useRef<any>(null);
  const scene = useRef<any>(null);
  const camera = useRef<any>(null);
  const glContext = useRef<any>(null);

  // Map des rotations cibles pour chaque face (à adapter selon ton modèle)
  const diceFaceRotations: Record<number, THREE.Euler> = {
    1: new THREE.Euler(-Math.PI / 2, 0, 0),                     // face 1 vers le haut
    2: new THREE.Euler(-Math.PI / 2, 0, 1.57),                  // face 2
    3: new THREE.Euler(0, 0, -Math.PI / 2),                     // face 3
    4: new THREE.Euler(Math.PI, 0, 0),                          // face 4
    5: new THREE.Euler(Math.PI / 2, 1.57, 1.57),                // face 5
    6: new THREE.Euler(Math.PI / 2, 1.57, 0),                   // face 6
  };

  async function onContextCreate(gl: ExpoWebGLRenderingContext) {
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
    scene.current = new THREE.Scene();
    camera.current = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.current.position.z = 3;
    glContext.current = gl;

    renderer.current = new Renderer({ gl });
    renderer.current.setSize(width, height);

    // Lumière
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.current.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7.5);
    scene.current.add(directionalLight);

    try {
      const asset = Asset.fromModule(require('../../assets/dice/3d_dice/3D_dice_model.glb'));
      await asset.downloadAsync();
      const response = await fetch(asset.uri);
      const arrayBuffer = await response.arrayBuffer();
      const loader = new GLTFLoader();
      loader.parse(
        arrayBuffer,
        '',
        (gltf: any) => {
          // Nettoyer les anciens dés
          diceRefs.current = [];
          // Créer deux dés clonés
          const dice1 = gltf.scene.clone();
          const dice2 = gltf.scene.clone();
          dice1.position.set(-0.6, 0, 0);
          dice2.position.set(0.6, 0, 0);
          dice1.scale.set(0.35, 0.35, 0.35);
          dice2.scale.set(0.35, 0.35, 0.35);
          scene.current.add(dice1);
          scene.current.add(dice2);
          diceRefs.current.push(dice1, dice2);
          // Rendu initial
          renderer.current.render(scene.current, camera.current);
          gl.endFrameEXP();
        },
        (error: any) => {
          console.error('Erreur de chargement du dé 3D:', error);
        }
      );
    } catch (error) {
      console.error("Erreur lors du chargement de l'asset:", error);
    }
  }

  // Animation réaliste de lancer de deux dés
  const rollDice = () => {
    if (diceRefs.current.length === 0 || isRolling.current) return;
    isRolling.current = true;

    const startTime = performance.now();
    const duration = 550; // 0.55s

    // Génère une cible différente pour chaque dé
    
    const targets = diceRefs.current.map(() => {
      const face = Math.floor(Math.random() * 6) + 1;

      const rotation = diceFaceRotations[face].clone();
      rotation.x += Math.PI * 8;
      rotation.y += Math.PI * 6;
      rotation.z += Math.PI * 4;
      return { face, rotation };
    });

    const startRotations = diceRefs.current.map(dice => dice.rotation.clone());

    const animate = (timestamp: number) => {
      const elapsed = timestamp - startTime;
      const t = Math.min(elapsed / duration, 1);

      diceRefs.current.forEach((dice, i) => {
        dice.rotation.x = THREE.MathUtils.lerp(startRotations[i].x, targets[i].rotation.x, t);
        dice.rotation.y = THREE.MathUtils.lerp(startRotations[i].y, targets[i].rotation.y, t);
        dice.rotation.z = THREE.MathUtils.lerp(startRotations[i].z, targets[i].rotation.z, t);
      });

      if (renderer.current && scene.current && camera.current && glContext.current) {
        renderer.current.render(scene.current, camera.current);
        glContext.current.endFrameEXP();
      }

      if (t < 1) {
        requestRef.current = requestAnimationFrame(animate);
      } else {
        // Snap à la fin
        diceRefs.current.forEach((dice, i) => {
          dice.rotation.copy(diceFaceRotations[targets[i].face]);
        });
        if (renderer.current && scene.current && camera.current && glContext.current) {
          renderer.current.render(scene.current, camera.current);
          glContext.current.endFrameEXP();
        }
        isRolling.current = false;

        // === Console.log du score combiné ===
        const faces = targets.map(t => t.face);
        let nouveau_score;
        if (faces[0] === faces[1]) {
          nouveau_score = `Double ${faces[0]}`;
          setScore(nouveau_score);
        } else {
          const [a, b] = faces;
          const high = Math.max(a, b);
          const low = Math.min(a, b);
          nouveau_score = `${high}${low}`;
          setScore(nouveau_score);
        }

        // === Fin console.log ===
      }
    };

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (requestRef.current !== null) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <TouchableWithoutFeedback
    onPress={rollDice}
  >
    <View style={{ flex: 1, width:'100%'}}>
      {/* Infos */}
      <View style={{ flex: 2, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Résultat du lancer : {score}</Text>
      </View>
      {/* Dés 3D */}
      <View style={{ flex: 5, width:'100%' }}>
        <GLView style={{ flex: 5, width: '100%', }} 
        onContextCreate={onContextCreate} />
      </View>
      {/* Bouton */}

    </View>
    </TouchableWithoutFeedback>
  );
}
 