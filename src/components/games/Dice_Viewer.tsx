import React, { useRef, useEffect, useImperativeHandle, forwardRef, useState } from 'react';
import { View, TouchableWithoutFeedback, Text, StyleSheet, Animated, ScrollView } from 'react-native';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';
import { Asset } from 'expo-asset';
//@ts-ignore
import { GLTFLoader } from '../../three/GLTFLoader';
import { ExpoWebGLRenderingContext } from 'expo-gl';
import { theme } from '../../theme/theme';

export type DiceViewerHandle = {
  rollDice: () => void;
};

type DiceViewerProps = {
  diceCount?: number;
  color?: string;
  onRoll?: (faces?: number[]) => void;
  onRollStart?: () => void;
  variant?: 'maya' | 'classic' | 'chooseNumber';
  canRoll?: boolean;
  playerNames?: string[];
  onReady?: () => void;
  disableInternalTouch?: boolean;
};

const diceFaceRotations: Record<number, THREE.Euler> = {
  1: new THREE.Euler(-Math.PI / 2, 0, 0),
  2: new THREE.Euler(-Math.PI / 2, 0, 1.57),
  3: new THREE.Euler(0, 0, -Math.PI / 2),
  4: new THREE.Euler(Math.PI, 0, 0),
  5: new THREE.Euler(Math.PI / 2, 1.57, 1.57),
  6: new THREE.Euler(Math.PI / 2, 1.57, 0),
};

const Dice_Viewer = forwardRef<DiceViewerHandle, DiceViewerProps>(
  ({ diceCount = 2, color = '#ffffff', onRoll, onRollStart, variant = 'classic', canRoll = true, playerNames = [], onReady, disableInternalTouch = false }, ref) => {
    const requestRef = useRef<number | null>(null);
    const diceRefs = useRef<THREE.Object3D[]>([]);
    const isRolling = useRef(false);
    const renderer = useRef<any>(null);
    const scene = useRef<any>(null);
    const camera = useRef<any>(null);
    const glContext = useRef<any>(null);
    const [loading, setLoading] = useState(true);
    const [shouldLoadModel, setShouldLoadModel] = useState(false);
    const [barreFinie, setBarreFinie] = useState(false);
    const progressBarWidth = useRef(new Animated.Value(0)).current;
    const modelLoadedRef = useRef(false);

    // Factorisation de la création des dés
    const createDices = (gltf: any, diceCount: number, color: string) => {
      if (!scene.current) return;
      // Nettoyer les anciens dés de la scène
      if (diceRefs.current.length > 0) {
        diceRefs.current.forEach(dice => scene.current.remove(dice));
      }
      diceRefs.current = [];
      // Paramètres de taille selon le nombre de dés et la variante
      let scale = 0.35;
      if (diceCount === 1) scale = 0.6;
      else if (diceCount === 2) {
        if (variant === 'maya') scale = 0.55;
        else if (variant === 'chooseNumber') scale = 0.6; // plus gros pour chooseNumber
        else scale = 0.40;
      }
      else if (diceCount === 3) scale = 0.40;
      else if (diceCount === 4) scale = 0.35;
      // Placement selon le nombre de dés
      for (let i = 0; i < diceCount; i++) {
        const dice = gltf.scene.clone();
        dice.traverse((child: any) => {
          if (child.isMesh && child.material) {
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            materials.forEach((mat: any) => {
              if (mat.name === 'Material.001') {
                mat.color.set(color);
              }
              if(mat.name === "Material"){
                mat.color.set("black");
              }
            });
          }
        });
        // Positionnement
        if (diceCount === 1) {
          dice.position.set(0, 0, 0);
        } else if (diceCount === 2) {
          let offset;
          if (variant === 'maya') offset = (i - 0.5) * 1.7;
          else if (variant === 'chooseNumber') offset = (i - 0.5) * 1.7; // plus espacé pour chooseNumber
          else offset = (i - 0.5) * 1.3;
          dice.position.set(offset, 0, 0);
        } else if (diceCount === 3) {
          if (i === 0) dice.position.set(-0.8, 0.5, 0); // haut gauche
          else if (i === 1) dice.position.set(0.8, 0.5, 0); // haut droite
          else if (i === 2) dice.position.set(0, -0.7, 0); // bas centre
        } else if (diceCount === 4) {
          // Carré 2x2
          const row = Math.floor(i / 2);
          const col = i % 2;
          const x = (col - 0.5) * 1.2;
          const y = (0.5 - row) * 1.2;
          dice.position.set(x, y, 0);
        }
        dice.scale.set(scale, scale, scale);
        scene.current.add(dice);
        diceRefs.current.push(dice);
      }
      if (renderer.current && camera.current && glContext.current) {
        renderer.current.render(scene.current, camera.current);
        glContext.current.endFrameEXP();
      }
    };

    // Stocker le gltf chargé pour réutilisation
    const gltfRef = useRef<any>(null);

    // Lance l'animation de la barre au montage
    useEffect(() => {
      progressBarWidth.setValue(0);
      Animated.timing(
        progressBarWidth,
        {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }
      ).start(() => {
        setBarreFinie(true);
      });
    }, []);

    // Charge le modèle 3D dès que possible
    async function onContextCreate(gl: ExpoWebGLRenderingContext) {
      scene.current = new THREE.Scene();
      camera.current = new THREE.PerspectiveCamera(75, gl.drawingBufferWidth / gl.drawingBufferHeight, 0.1, 1000);
      camera.current.position.z = 3;
      glContext.current = gl;
      renderer.current = new Renderer({ gl });
      renderer.current.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
      
      // Lumière
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
      scene.current.add(ambientLight);
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(5, 10, 7.5);
      scene.current.add(directionalLight);
      
      // Empêche le double chargement
      if (modelLoadedRef.current) {
        return;
      }
      modelLoadedRef.current = true;
      
      try {
        const asset = Asset.fromModule(require('../../assets/dice/3d_dice/3D_dice_model.glb'));
        await asset.downloadAsync();
        const uri = asset.localUri || asset.uri;
        const loader = new GLTFLoader();
        await loader.loadAsync(uri).then((gltf: any) => {
          gltfRef.current = gltf;
          try {
            createDices(gltf, diceCount, color);
          } catch (e) {
            console.error('Erreur lors de l\'ajout des dés à la scène:', e);
          }
          setLoading(false);
          if (typeof onReady === 'function') onReady();
        }).catch((error: any) => {
          console.error('Erreur de chargement du dé 3D:', error);
          setLoading(false);
        });
      } catch (error) {
        console.error('Erreur lors du chargement de l\'asset:', error);
        setLoading(false);
      }
    }

    // Animation réaliste de lancer de dés
    const rollDice = () => {
      if (!canRoll) return;
      if (diceRefs.current.length === 0 || isRolling.current) return;
      isRolling.current = true;
      if (onRollStart) onRollStart();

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

        for (let i = 0; i < diceRefs.current.length; i++) {
          const dice = diceRefs.current[i];
          if (!dice || !startRotations[i] || !targets[i]) {
            isRolling.current = false;
            return; // Stoppe l'animation si le nombre de dés a changé
          }
          dice.rotation.x = THREE.MathUtils.lerp(startRotations[i].x, targets[i].rotation.x, t);
          dice.rotation.y = THREE.MathUtils.lerp(startRotations[i].y, targets[i].rotation.y, t);
          dice.rotation.z = THREE.MathUtils.lerp(startRotations[i].z, targets[i].rotation.z, t);
        }

        if (renderer.current && scene.current && camera.current && glContext.current) {
          renderer.current.render(scene.current, camera.current);
          glContext.current.endFrameEXP();
        }

        if (t < 1) {
          requestRef.current = requestAnimationFrame(animate);
        } else {
          // Snap à la fin
          for (let i = 0; i < diceRefs.current.length; i++) {
            const dice = diceRefs.current[i];
            if (!dice || !targets[i]) continue;
            dice.rotation.copy(diceFaceRotations[targets[i].face]);
          }
          if (renderer.current && scene.current && camera.current && glContext.current) {
            renderer.current.render(scene.current, camera.current);
            glContext.current.endFrameEXP();
          }
          isRolling.current = false;

          // Callback avec les faces obtenues
          if (onRoll) {
            const faces = targets.map(t => t.face);
            onRoll(faces);
          }
        }
      };

      requestRef.current = requestAnimationFrame(animate);
    };

    // Effet pour réagir aux changements de diceCount ou color
    useEffect(() => {
      if (scene.current && gltfRef.current) {
        createDices(gltfRef.current, diceCount, color);
      }
      // Pas de dépendance sur scene/gltfRef car elles ne changent pas
    }, [diceCount, color]);

    useImperativeHandle(ref, () => ({
      rollDice,
    }));

    useEffect(() => {
      return () => {
        if (requestRef.current !== null) cancelAnimationFrame(requestRef.current);
      };
    }, []);

    if (disableInternalTouch) {
      return (
        <View style={{ flex: 1, width: '100%' }}>
          <GLView style={{ flex: 1, width: '100%' }} onContextCreate={onContextCreate} />
          {playerNames.length > 0 && (
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              {Array.from({ length: diceCount }).map((_, i) => (
                <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }} numberOfLines={1} ellipsizeMode="tail">
                    {playerNames[i] || ''}
                  </Text>
                </View>
              ))}
            </View>
          )}
          { (loading || !barreFinie) && (
            <View style={[styles.loadingContainer, { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }]}> 
              <Text style={styles.loadingText}>Chargement des dés…</Text>
              <View style={styles.progressBarBg}>
                <Animated.View style={[styles.progressBar, { width: progressBarWidth.interpolate({inputRange: [0,1], outputRange: ['0%','100%']}), backgroundColor: color }]} />
              </View>
            </View>
          )}
        </View>
      );
    }
    return (
      <TouchableWithoutFeedback onPress={rollDice}>
        <View style={{ flex: 1, width: '100%' }}>
          <GLView style={{ flex: 1, width: '100%' }} onContextCreate={onContextCreate} />
          {playerNames.length > 0 && (
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
              {Array.from({ length: diceCount }).map((_, i) => (
                <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }} numberOfLines={1} ellipsizeMode="tail">
                    {playerNames[i] || ''}
                  </Text>
                </View>
              ))}
            </View>
          )}
          { (loading || !barreFinie) && (
            <View style={[styles.loadingContainer, { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }]}> 
              <Text style={styles.loadingText}>Chargement des dés…</Text>
              <View style={styles.progressBarBg}>
                <Animated.View style={[styles.progressBar, { width: progressBarWidth.interpolate({inputRange: [0,1], outputRange: ['0%','100%']}), backgroundColor: color }]} />
              </View>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    );
  }
);

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background.main,
  },
  loadingText: {
    color: theme.colors.text.primary,
    fontSize: 18,
    marginBottom: 24,
    fontWeight: 'bold',
  },
  progressBarBg: {
    width: 180,
    height: 10,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBar: {
    height: 10,
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
});

export default Dice_Viewer;
