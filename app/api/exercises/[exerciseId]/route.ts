// app/api/exercises/[exerciseId]/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface ExerciseData {
  id: string;
  title: string;
  problem: string;
  expectedAnswer: string;
  hints: string[];
  topics: string[];
  difficulty: string;
  courseId: string;
  chapterId: string;
}

// Exercices pré-générés 
const exerciseDatabase: Record<string, ExerciseData> = {
  'ex-math-001': {
    id: 'ex-math-001',
    title: 'Résoudre une équation linéaire simple',
    problem: 'Résous l\'équation : 2x + 5 = 13',
    expectedAnswer: 'x = 4',
    hints: [
      'Soustrais 5 de chaque côté de l\'équation',
      'Tu devrais avoir : 2x = 8',
      'Divise les deux côtés par 2',
    ],
    topics: ['Équations', 'Algèbre', '1er degré'],
    difficulty: 'facile',
    courseId: 'math',
    chapterId: 'ch2',
  },
  'ex-math-002': {
    id: 'ex-math-002',
    title: 'Système d\'équations',
    problem: 'Résous le système :\n2x + y = 7\nx - y = 1',
    expectedAnswer: 'x = 8/3, y = 5/3',
    hints: [
      'Utilise la méthode d\'addition',
      'Additionne les deux équations pour éliminer y',
      '3x = 8, donc x = 8/3',
    ],
    topics: ['Systèmes', 'Équations', 'Algèbre'],
    difficulty: 'moyen',
    courseId: 'math',
    chapterId: 'ch2',
  },
  'ex-french-001': {
    id: 'ex-french-001',
    title: 'Conjugaison au présent',
    problem: 'Conjugue le verbe "être" à la 3e personne du singulier au présent.',
    expectedAnswer: 'il est',
    hints: ['Pense au verbe "être"', 'C\'est une forme irrégulière', 'Il/Elle ... au présent'],
    topics: ['Conjugaison', 'Verbe être', 'Présent'],
    difficulty: 'facile',
    courseId: 'french',
    chapterId: 'ch1',
  },
  'ex-english-001': {
    id: 'ex-english-001',
    title: 'Present Simple - Affirmative',
    problem: 'Complete: "She ___ (go) to school every day."',
    expectedAnswer: 'goes',
    hints: [
      'Au présent simple avec "she", ajoute -s ou -es',
      'Le verbe est "go"',
      'Avec "she", c\'est : she goes',
    ],
    topics: ['Present Simple', 'Verbes', 'Grammaire'],
    difficulty: 'facile',
    courseId: 'english',
    chapterId: 'ch1',
  },
  'ex-physics-001': {
    id: 'ex-physics-001',
    title: 'Calcul de force',
    problem: 'Un objet a une masse de 5 kg. Calcule son poids sur Terre (g = 10 m/s²).',
    expectedAnswer: '50 N',
    hints: [
      'Utilise la formule : P = m × g',
      'P = force en Newtons',
      '5 × 10 = 50',
    ],
    topics: ['Force', 'Poids', 'Mécanique'],
    difficulty: 'facile',
    courseId: 'physics',
    chapterId: 'ch1',
  },
};

export async function GET(request: NextRequest, { params }: { params: { exerciseId: string } }) {
  try {
    const { exerciseId } = params;

    // Validation
    if (!exerciseId) {
      return NextResponse.json(
        { error: 'ID d\'exercice manquant' },
        { status: 400 }
      );
    }

    // Récupère l'exercice
    const exercise = exerciseDatabase[exerciseId];

    if (!exercise) {
      return NextResponse.json(
        { error: `Exercice "${exerciseId}" non trouvé` },
        { status: 404 }
      );
    }

    // Retourne l'exercice SANS la réponse attendue (sécurité côté client)
    return NextResponse.json({
      id: exercise.id,
      title: exercise.title,
      problem: exercise.problem,
      hints: exercise.hints,
      topics: exercise.topics,
      difficulty: exercise.difficulty,
      courseId: exercise.courseId,
      chapterId: exercise.chapterId,
      // expectedAnswer est volontairement absent pour la sécurité
    });
  } catch (error) {
    console.error(' Erreur GET exercise:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération de l\'exercice' },
      { status: 500 }
    );
  }
}
