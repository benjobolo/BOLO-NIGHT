export function getDrinksText(drinks: string): string {
  // Cas cul sec
  if (drinks === '10' ) {
    return 'UN CUL SEC EN JEU';
  }else if (drinks ==="10.0"){
    return 'Distribues un cul sec si tu trouve'
  }else if(drinks ==="0.10"){
    return 'Prends un cul sec si tu te trompe'
  }
  // Cas "prends X si tu te trompes" (0.x sauf 0.10)
  if (/^0\.[0-9]+$/.test(drinks) && drinks !== '0.10') {
    const x = drinks.split('.')[1].replace(/^0+/, ''); // enlève les zéros initiaux
    return `Prends ${parseInt(x)} si tu te trompes`;
  }
  // Cas "distribue X si tu trouves" (x.0 sauf 10.0)
  if (/^[1-9][0-9]*\.0$/.test(drinks) && drinks !== '10.0') {
    return `Distribue ${parseInt(drinks)} gorgée${parseInt(drinks) > 1 ? 's' : ''} si tu trouves`;
  }
  // Cas général
  return `${parseFloat(drinks)} gorgée${parseFloat(drinks) > 1 ? 's' : ''} en jeu`;
} 