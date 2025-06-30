// usePreloadAssets.ts
import { useEffect, useState } from 'react';
import { Asset } from 'expo-asset';

export function usePreloadAssets() {
  const [assetsLoaded, setAssetsLoaded] = useState(false);

  useEffect(() => {
    async function loadAssets() {
      try {
        await Asset.loadAsync([
          require('../assets/dice/3d_dice/3D_dice_model.glb'), // ajoute ici tout ce que tu veux précharger
        ]);
        setAssetsLoaded(true);
      } catch (err) {
        console.error('Erreur de préchargement des assets :', err);
      }
    }

    loadAssets();
  }, []);

  return assetsLoaded;
}
