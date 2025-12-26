import { NextRequest, NextResponse } from 'next/server';

interface EvaluateExercisePayload {
  problem: string;
  studentAnswer: string;
  expectedAnswer: string;
  difficulty: string;
  courseId: string;
  hints: string[];
}

const getEvaluationPrompt = (courseId: string): string => {
  const prompts: Record<string, string> = {
    math: `Tu es un professeur de mathématiques expert et bienveillant.
Évalue la réponse de l'étudiant. Sois PRÉCIS et DÉTAILLÉ.
Si c'est correct: félicite et explique brièvement pourquoi.
Si c'est faux: explique COMMENT faire correctement avec tous les calculs détaillés, étape par étape.`,

    french: `Tu es un professeur de français expert et bienveillant.
Évalue la réponse de l'étudiant. Sois PRÉCIS et DÉTAILLÉ.
Si c'est correct: félicite et explique brièvement pourquoi.
Si c'est faux: explique COMMENT faire correctement avec explications grammaticales/littéraires complètes.`,

    english: `Tu es un professeur d'anglais expert et bienveillant.
Évalue la réponse de l'étudiant. Sois PRÉCIS et DÉTAILLÉ.
Si c'est correct: félicite et explique brièvement pourquoi.
Si c'est faux: explique COMMENT faire correctement avec explications grammaticales/sémantiques complètes.`,

    physics: `Tu es un professeur de physique expert et bienveillant.
Évalue la réponse de l'étudiant. Sois PRÉCIS et DÉTAILLÉ.
Si c'est correct: félicite et explique brièvement pourquoi.
Si c'est faux: explique COMMENT faire correctement avec tous les calculs et formules étape par étape.`,
  };

  return prompts[courseId] || prompts.math;
};

export async function POST(request: NextRequest) {
  try {
    const body: EvaluateExercisePayload = await request.json();
    const { problem, studentAnswer, expectedAnswer, difficulty, courseId, hints } = body;

    // Validation
    if (!problem || !studentAnswer || !expectedAnswer || !courseId) {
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

    // Analyse simple: vérifie si la réponse est similaire à la réponse attendue
    const studentAnswerNorm = studentAnswer.toLowerCase().trim();
    const expectedAnswerNorm = expectedAnswer.toLowerCase().trim();
    const isCorrect =
      studentAnswerNorm === expectedAnswerNorm ||
      studentAnswerNorm.includes(expectedAnswerNorm) ||
      expectedAnswerNorm.includes(studentAnswerNorm);

    const systemPrompt = `Tu es un tuteur IA expert et bienveillant.
${getEvaluationPrompt(courseId)}

Format ta réponse TOUJOURS ainsi (JSON valide):
{
  "isCorrect": true/false,
  "feedback": "Feedback court et bienveillant (1-2 phrases)",
  "correction": "La CORRECTION COMPLÈTE et DÉTAILLÉE. Montre chaque étape. Sois très clair et pédagogue.",
  "tips": "Un conseil pour progresser ou éviter cette erreur",
  "score": 1 ou 0
}`;

    const userPrompt = `Problème: "${problem}"
Réponse attendue: "${expectedAnswer}"
Réponse de l'étudiant: "${studentAnswer}"
Difficulté: ${difficulty}

${hints && hints.length > 0 ? `Indices disponibles: ${hints.join(', ')}` : ''}

Évalue la réponse de cet étudiant. Sois JUSTE mais ENCOURAGEANT.`;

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
        max_tokens: 1000,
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
                          studentAnswer,
                          expectedAnswer,
                          isCorrect: parsed.isCorrect || isCorrect,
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
                      error: 'Erreur parsing correction',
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
    console.error(' Erreur evaluate-exercise:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'évaluation d\'exercice' },
      { status: 500 }
    );
  }
}
