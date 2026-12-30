const adjectives = [
  "Intrépide", "Mystique", "Féroce", "Royal", "Danseur",
  "Légendaire", "Furtif", "Brillant", "Rapide", "Nocturne",
  "Solaire", "Céleste", "Sauvage", "Éternel", "Fabuleux",
  "Tropical", "Flamboyant", "Rusé", "Agile", "Audacieux",
];

const nouns = [
  "Lion", "Étoile", "Tigre", "Phénix", "Panthère",
  "Faucon", "Cobra", "Lynx", "Jaguar", "Loup",
  "Dragon", "Aigle", "Zéphyr", "Orage", "Éclair",
  "Viper", "Renard", "Ombre", "Flamme", "Comète",
];

export function generatePseudo(): string {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 100);
  return `${noun} ${adj} ${num}`;
}

const PSEUDO_KEY = "la-bande-pseudo";
const VISITOR_KEY = "la-bande-visitor";

export function getOrCreateVisitor(): { id: string; pseudo: string } {
  let id = localStorage.getItem(VISITOR_KEY);
  let pseudo = localStorage.getItem(PSEUDO_KEY);

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
  }
  if (!pseudo) {
    pseudo = generatePseudo();
    localStorage.setItem(PSEUDO_KEY, pseudo);
  }

  return { id, pseudo };
}

export function updatePseudo(pseudo: string) {
  localStorage.setItem(PSEUDO_KEY, pseudo);
}
