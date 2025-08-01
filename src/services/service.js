import { dummyProducts } from './dummy';

export const fetchProductsFromAudio = async (audioPath) => {
  console.log("Audio reçu :", audioPath);
  
  // Simule un traitement
  return new Promise((resolve) => {
    setTimeout(() => resolve(dummyProducts), 500);
  });
}; 