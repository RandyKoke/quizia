// app/api/quiz/evaluate-answer/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface EvaluateAnswerPayload {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  correctIndex: number;
  options: string[];
  level: string;
  courseId: string;
}

const getEvaluationPrompt = (courseId: string): string => {
  const prompts: Record<string, string> = {
    math: `Tu es un professeur de mathématiques expert. 
Analyse la réponse de l'étudiant et génère une explication CLAIRE avec:
1. Si la réponse est correcte ou non
2. Le CHEMINEMENT EXACT étape par étape (avec calculs détaillés)
3. Les erreurs courantes si c'est faux
4. Une explication brève de POURQUOI c'est la bonne réponse`,

    french: `Tu es un professeur de français expert.
Analyse la réponse de l'étudiant et génère une explication CLAIRE avec:
1. Si la réponse est correcte ou non
2. L'EXPLICATION GRAMMATICALE ou LITTÉRAIRE
3. Les pièges ou confusion courante si c'est faux
4. Une règle de base qui justifie la réponse correcte`,

    english: `Tu es un professeur d'anglais expert.
Analyse la réponse de l'étudiant et génère une explication CLAIRE avec:
1. Si la réponse est correcte ou non
2. L'EXPLICATION GRAMMATICALE ou SÉMANTIQUE
3. Les confusions courantes si c'est faux
4. Un exemple supplémentaire qui clarify la réponse`,

    physics: `Tu es un professeur de physique expert.
Analyse la réponse de l'étudiant et génère une explication CLAIRE avec:
1. Si la réponse est correcte ou non
2. Le CHEMINEMENT EXACT étape par étape (avec formules et calculs)
3. Les erreurs physiques courantes si c'est faux
4. Une explication brève de POURQUOI c'est la bonne réponse`,
  };

  return prompts[courseId] || prompts.math;
};

export async function POST(request: NextRequest) {
  try {
    const body: EvaluateAnswerPayload = await request.json();
    const { question, userAnswer, correctAnswer, options, level, courseId } = body;

    // Validation
    if (!question || !userAnswer || !correctAnswer || !courseId) {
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

    const isCorrect = userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();

    const systemPrompt = `Tu es un tuteur IA expert et bienveillant.
${getEvaluationPrompt(courseId)}

Format ta réponse TOUJOURS ainsi:
{
  "isCorrect": true/false,
  "explanation": "L'explication DÉTAILLÉE et CLAIRE...",
  "reasoning": "Pourquoi c'est correct/incorrect...",
  "tips": "Un conseil pour éviter cette erreur (si applicable)"
}`;

    const userPrompt = `Question: "${question}"
Options: ${options.join(' | ')}
Réponse de l'étudiant: "${userAnswer}"
Bonne réponse: "${correctAnswer}"
Niveau: ${level}

Explique pourquoi ${isCorrect ? 'c\'est correct' : 'c\'est incorrect'} et comment obtenir la bonne réponse.`;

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
        max_tokens: 800,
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
                  const score = isCorrect ? 1 : 0;

                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({
                        type: 'evaluation',
                        data: {
                          ...parsed,
                          isCorrect,
                          score,
                          userAnswer,
                          correctAnswer,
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
                      error: 'Erreur parsing explication',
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
    console.error(' Erreur evaluate-answer:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'évaluation' },
      { status: 500 }
    );
  }
}
