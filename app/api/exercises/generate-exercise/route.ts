// app/api/exercises/generate-exercise/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface GenerateExercisePayload {
  courseId: string;
  chapterId: string;
  level: string;
  exerciseNumber: number;
  topics: string[];
}

// Difficultés des exercices (basé sur le numéro)
const getExerciseDifficulty = (exerciseNumber: number): string => {
  if (exerciseNumber <= 2) return 'facile';
  if (exerciseNumber === 3) return 'moyen';
  if (exerciseNumber === 4) return 'difficile';
  return 'très difficile';
};

const getDifficultyLabel = (difficulty: string): string => {
  const labels: Record<string, string> = {
    facile: '⭐ Facile',
    moyen: '⭐⭐ Moyen',
    difficile: '⭐⭐⭐ Difficile',
    'très difficile': '⭐⭐⭐⭐ Très Difficile',
  };
  return labels[difficulty] || 'Facile';
};

// Prompts pour générer exercices (différent du quiz)
const getSystemPrompt = (courseId: string, difficulty: string): string => {
  const basePrompt = `Tu es un professeur expert qui crée des exercices pratiques de haute qualité.
Tu génères des exercices SANS QCM, où l'étudiant doit écrire sa réponse complètement.

IMPORTANT: Réponds TOUJOURS en JSON valide, dans un bloc de code JSON:
{
  "title": "Titre court de l'exercice",
  "problem": "L'énoncé complet et clair de l'exercice",
  "difficulty": "${difficulty}",
  "expectedAnswer": "La réponse attendue (ou format attendu)",
  "hints": ["Indice 1", "Indice 2", "Indice 3"],
  "topics": ["Sujet 1", "Sujet 2"]
}

Difficulté: ${getDifficultyLabel(difficulty)}
Matière: ${courseId === 'math' ? 'Mathématiques' : courseId === 'french' ? 'Français' : courseId === 'english' ? 'Anglais' : 'Physique'}`;

  const difficultyModifiers: Record<string, string> = {
    facile:
      'Crée un exercice SIMPLE et DIRECT. Une seule étape. Concepts fondamentaux. L\'étudiant doit écrire UNE réponse courte.',
    moyen:
      'Crée un exercice demandant 2-3 étapes. Mix de concepts. L\'étudiant doit montrer son travail ou donner une réponse détaillée.',
    difficile:
      'Crée un exercice demandant 3-4 étapes. Application de plusieurs concepts. Calculs modérés. Réponse détaillée requise.',
    'très difficile':
      'Crée un exercice demandant 5+ étapes. Synthèse de concepts avancés. Calculs complexes. Justification complète requise.',
  };

  return `${basePrompt}\n\n${difficultyModifiers[difficulty] || difficultyModifiers.facile}`;
};

const getUserPrompt = (courseId: string, difficulty: string, topics: string[], exerciseNumber: number): string => {
  const topicsList = topics.slice(0, 3).join(', ');

  const prompts: Record<string, string> = {
    math: `Génère un exercice de mathématiques ${difficulty} sur: ${topicsList}
L'exercice doit avoir UNE réponse unique et vérifiable.
Format: "Résoudre...", "Calculer...", "Trouver...", etc.
L'étudiant doit ÉCRIRE sa réponse complètement (pas de choix multiple).
Donne un énoncé clair et sans ambiguïté.`,

    french: `Génère un exercice de français ${difficulty} sur: ${topicsList}
Peut être: grammaire, conjugaison, littérature, ou analyse de texte.
Format: "Complète...", "Analyse...", "Explique...", "Conjugue...", etc.
L'étudiant doit ÉCRIRE sa réponse complètement.
Donne un énoncé clair et sans ambiguïté.`,

    english: `Génère un exercice d'anglais ${difficulty} sur: ${topicsList}
Peut être: grammaire, vocabulaire, rédaction, ou compréhension.
Format: "Complète...", "Traduis...", "Rédige...", "Corrige...", etc.
L'étudiant doit ÉCRIRE sa réponse complètement.
Donne un énoncé clair et sans ambiguïté.`,

    physics: `Génère un exercice de physique ${difficulty} sur: ${topicsList}
L'exercice doit avoir UNE réponse unique et vérifiable.
Format: "Calculer...", "Déterminer...", "Analyser...", etc.
Inclus les unités appropriées.
L'étudiant doit ÉCRIRE sa réponse avec calculs.
Donne un énoncé clair et sans ambiguïté.`,
  };

  return prompts[courseId] || prompts.math;
};

export async function POST(request: NextRequest) {
  try {
    const body: GenerateExercisePayload = await request.json();
    const { courseId, chapterId, level, exerciseNumber, topics } = body;

    // Validation
    if (!courseId || !chapterId || !level || exerciseNumber === undefined || !topics?.length) {
      return NextResponse.json(
        { error: 'Paramètres invalides ou manquants' },
        { status: 400 }
      );
    }

    const difficulty = getExerciseDifficulty(exerciseNumber);
    const apiKey = process.env.OPENROUTER_API_KEY;
    const baseUrl = process.env.OPENROUTER_BASE_URL || 'https://openrouter.io/api/v1';
    const model = process.env.OPENROUTER_MODEL || 'gpt-3.5-turbo';

    if (!apiKey) {
      console.error(' OPENROUTER_API_KEY non défini dans .env');
      return NextResponse.json(
        { error: 'Configuration serveur invalide' },
        { status: 500 }
      );
    }

    const systemPrompt = getSystemPrompt(courseId, difficulty);
    const userPrompt = getUserPrompt(courseId, difficulty, topics, exerciseNumber);

    // Appel OpenRouter API avec streaming
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://quizia.local',
        'X-Title': 'QuizIA',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: userPrompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 600,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error(' Erreur OpenRouter:', response.status, errorData);
      return NextResponse.json(
        { error: `Erreur API OpenRouter: ${response.status}` },
        { status: response.status }
      );
    }

    // Streaming: accumule les chunks et parse le JSON
    const encoder = new TextEncoder();
    let fullContent = '';

    const customStream = new ReadableStream({
      async start(controller) {
        try {
          const reader = response.body?.getReader();
          if (!reader) throw new Error('Pas de reader disponible');

          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              // Parse et envoie le JSON final
              try {
                const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                  const parsed = JSON.parse(jsonMatch[0]);
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({
                        type: 'exercise',
                        data: {
                          id: `ex${Date.now()}`,
                          ...parsed,
                          exerciseNumber,
                          courseId,
                          chapterId,
                          level,
                        },
                        done: true,
                      })}\n\n`
                    )
                  );
                }
              } catch (parseError) {
                console.error(' Erreur parsing JSON:', parseError);
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({
                      type: 'error',
                      error: 'Erreur parsing exercice',
                      done: true,
                    })}\n\n`
                  )
                );
              }
              controller.close();
              break;
            }

            const chunk = new TextDecoder().decode(value);
            fullContent += chunk;

            // Parse SSE format: data: {"delta":{"content":"..."}}
            const lines = chunk.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') continue;

                try {
                  const parsed = JSON.parse(data);
                  const token = parsed.choices?.[0]?.delta?.content || '';

                  if (token) {
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({
                          type: 'token',
                          token,
                          done: false,
                        })}\n\n`
                      )
                    );
                  }
                } catch (e) {
                  // Skip invalid JSON lines
                }
              }
            }
          }
        } catch (error) {
          console.error(' Erreur stream:', error);
          controller.error(error);
        }
      },
    });

    return new NextResponse(customStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error(' Erreur generate-exercise:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la génération d\'exercice' },
      { status: 500 }
    );
  }
}
