// app/api/quiz/generate-question/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface GenerateQuestionPayload {
  courseId: string;
  chapterId: string;
  level: string;
  questionNumber: number;
  totalQuestions: number;
  topics: string[];
}

// Mapping progression % vers niveaux
const getLevelName = (level: string): string => {
  const levels: Record<string, string> = {
    novice: 'Novice (Concepts basiques)',
    beginner: 'Débutant (Petit calcul)',
    intermediate: 'Intermédiaire (Calcul mixte)',
    confirmed: 'Confirmé (Calcul complexe)',
    advanced: 'Avancé (Application)',
    expert: 'Expert (Synthèse)',
  };
  return levels[level] || 'Novice';
};

// Prompts adaptés par niveau et matière
const getSystemPrompt = (courseId: string, level: string): string => {
  const basePrompt = `Tu es un professeur expérimenté qui crée des questions de quiz de haute qualité.
Tu génères TOUJOURS des questions à choix multiples avec EXACTEMENT 4 options.
La première option est TOUJOURS la bonne réponse.
Les 3 autres options sont des distracteurs plausibles.

Niveau actuel: ${getLevelName(level)}
Matière: ${courseId === 'math' ? 'Mathématiques' : courseId === 'french' ? 'Français' : courseId === 'english' ? 'Anglais' : 'Physique'}

IMPORTANT: Réponds TOUJOURS en JSON valide, dans un bloc de code JSON (pas de texte avant/après):
{
  "question": "La question exacte",
  "options": ["Bonne réponse", "Distracteur 1", "Distracteur 2", "Distracteur 3"],
  "correctIndex": 0
}`;

  const levelModifiers: Record<string, string> = {
    novice:
      'Crée des questions sur les concepts FONDAMENTAUX et SIMPLES. Vocabulaire simple. Une seule étape de calcul max.',
    beginner:
      'Crée des questions sur les concepts ÉLÉMENTAIRES. Calcul simple (1-2 étapes). Vocabulaire courant.',
    intermediate:
      'Crée des questions demandant 2-3 étapes de résolution. Mix de définitions et calculs.',
    confirmed:
      'Crée des questions exigeant 3-4 étapes. Applique plusieurs concepts. Calculs modérément complexes.',
    advanced:
      'Crée des questions exigeant 4-5 étapes. Combine plusieurs concepts. Calculs complexes. Raisonnement critique.',
    expert:
      'Crée des questions exigeant 5+ étapes. Synthèse de plusieurs concepts. Calculs très complexes. Raisonnement critique approfondi.',
  };

  return `${basePrompt}\n\n${levelModifiers[level] || levelModifiers.novice}`;
};

const getUserPrompt = (courseId: string, level: string, topics: string[], questionNumber: number): string => {
  const topicsList = topics.slice(0, 3).join(', ');

  const prompts: Record<string, string> = {
    math: `Génère une question de mathématiques sur les sujets: ${topicsList}
Les calculs doivent être clairs et avoir UNE solution unique.
La bonne réponse doit être numériquement exacte.
Les distracteurs doivent être des erreurs courantes ou variations arithmétiques.`,

    french: `Génère une question de français sur les sujets: ${topicsList}
Peut être grammaire, conjugaison, littérature, ou vocabulaire.
La bonne réponse doit être sans ambiguïté.
Les distracteurs doivent être plausibles mais incorrects.`,

    english: `Génère une question d'anglais sur les sujets: ${topicsList}
Peut être grammaire, vocabulaire, ou compréhension.
La bonne réponse doit être sans ambiguïté.
Les distracteurs doivent être plausibles mais incorrects.`,

    physics: `Génère une question de physique sur les sujets: ${topicsList}
Les calculs doivent être clairs et avoir UNE solution unique.
Inclus les unités et ordres de grandeur corrects.
La bonne réponse doit être physiquement exacte.
Les distracteurs doivent être des erreurs physiques ou mathématiques courantes.`,
  };

  return prompts[courseId] || prompts.math;
};

export async function POST(request: NextRequest) {
  try {
    const body: GenerateQuestionPayload = await request.json();
    const { courseId, chapterId, level, questionNumber, topics } = body;

    // Validation
    if (!courseId || !chapterId || !level || questionNumber === undefined || !topics?.length) {
      return NextResponse.json(
        { error: 'Paramètres invalides ou manquants' },
        { status: 400 }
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

    const systemPrompt = getSystemPrompt(courseId, level);
    const userPrompt = getUserPrompt(courseId, level, topics, questionNumber);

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
        max_tokens: 500,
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
                        type: 'question',
                        data: {
                          id: `q${Date.now()}`,
                          ...parsed,
                          level,
                          courseId,
                          chapterId,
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
                      error: 'Erreur parsing réponse',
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
    console.error(' Erreur generate-question:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la génération de question' },
      { status: 500 }
    );
  }
}
