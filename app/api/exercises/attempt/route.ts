// app/api/exercises/attempt/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface AttemptPayload {
  exerciseId: string;
  studentAnswer: string;
  courseId: string;
  attemptNumber: number;
}

// Même exercice DB pour validation
const exerciseDatabase: Record<string, any> = {
  'ex-math-001': {
    expectedAnswer: 'x = 4',
    difficulty: 'facile',
    hints: ['Soustrais 5 de chaque côté de l\'équation', 'Tu devrais avoir : 2x = 8', 'Divise les deux côtés par 2'],
  },
  'ex-math-002': {
    expectedAnswer: 'x = 8/3, y = 5/3',
    difficulty: 'moyen',
    hints: ['Utilise la méthode d\'addition', 'Additionne les deux équations pour éliminer y', '3x = 8, donc x = 8/3'],
  },
  'ex-french-001': {
    expectedAnswer: 'il est',
    difficulty: 'facile',
    hints: ['Pense au verbe "être"', 'C\'est une forme irrégulière', 'Il/Elle ... au présent'],
  },
  'ex-english-001': {
    expectedAnswer: 'goes',
    difficulty: 'facile',
    hints: ['Au présent simple avec "she", ajoute -s ou -es', 'Le verbe est "go"', 'Avec "she", c\'est : she goes'],
  },
  'ex-physics-001': {
    expectedAnswer: '50 N',
    difficulty: 'facile',
    hints: ['Utilise la formule : P = m × g', 'P = force en Newtons', '5 × 10 = 50'],
  },
};

const getEvaluationPrompt = (courseId: string): string => {
  const prompts: Record<string, string> = {
    math: `Tu es un professeur de mathématiques expert.
Évalue la réponse de manière STRICTE mais JUSTE.
Les réponses doivent être EXACTES mathématiquement.
Format réponse JSON:
{
  "isCorrect": true/false,
  "feedback": "Feedback court (1-2 phrases)",
  "tips": "Conseil si faux"
}`,

    french: `Tu es un professeur de français expert.
Évalue la réponse avec flexibilité grammaticale.
Accepte les variations acceptables.
Format réponse JSON:
{
  "isCorrect": true/false,
  "feedback": "Feedback court (1-2 phrases)",
  "tips": "Conseil si faux"
}`,

    english: `Tu es un professeur d'anglais expert.
Évalue la réponse avec flexibilité grammaticale.
Accepte les variations acceptables.
Format réponse JSON:
{
  "isCorrect": true/false,
  "feedback": "Feedback court (1-2 phrases)",
  "tips": "Conseil si faux"
}`,

    physics: `Tu es un professeur de physique expert.
Évalue la réponse de manière STRICTE.
Les réponses doivent inclure les bonnes unités.
Format réponse JSON:
{
  "isCorrect": true/false,
  "feedback": "Feedback court (1-2 phrases)",
  "tips": "Conseil si faux"
}`,
  };

  return prompts[courseId] || prompts.math;
};

export async function POST(request: NextRequest) {
  try {
    const body: AttemptPayload = await request.json();
    const { exerciseId, studentAnswer, courseId, attemptNumber } = body;

    // Validation
    if (!exerciseId || !studentAnswer || !courseId) {
      return NextResponse.json(
        { error: 'Paramètres invalides ou manquants' },
        { status: 400 }
      );
    }

    // Récupère l'exercice
    const exerciseInfo = exerciseDatabase[exerciseId];
    if (!exerciseInfo) {
      return NextResponse.json(
        { error: `Exercice "${exerciseId}" non trouvé` },
        { status: 404 }
      );
    }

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

    const systemPrompt = `Tu es un tuteur IA expert et bienveillant.
${getEvaluationPrompt(courseId)}

Réponse attendue: "${exerciseInfo.expectedAnswer}"
Réponse étudiant: "${studentAnswer}"
Tentative: ${attemptNumber}

Sois JUSTE et ENCOURAGEANT. Valide si la réponse est essentiellement correcte (même si format légèrement différent).`;

    const userPrompt = `La réponse de l'étudiant est-elle correcte ?
Donne un feedback constructif.`;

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
        max_tokens: 300,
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
                        type: 'evaluation',
                        data: {
                          ...parsed,
                          exerciseId,
                          studentAnswer,
                          expectedAnswer: exerciseInfo.expectedAnswer,
                          attemptNumber,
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
                      error: 'Erreur parsing évaluation',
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

            // Parse SSE format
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
    console.error(' Erreur attempt exercise:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'évaluation' },
      { status: 500 }
    );
  }
}
