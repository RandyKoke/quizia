// app/api/stats/save-session/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface SaveSessionPayload {
  courseId: string;
  type: 'quiz' | 'exercises';
  score: number;
  maxScore: number;
  duration: number; // en secondes
  details?: Array<{
    questionId: string;
    correct: boolean;
    timeSpent: number;
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body: SaveSessionPayload = await request.json();
    const { courseId, type, score, maxScore, duration, details } = body;

    // Validation
    if (!courseId || !type || score === undefined || !maxScore || !duration) {
      return NextResponse.json(
        { error: 'Paramètres invalides ou manquants' },
        { status: 400 }
      );
    }

    // En prod : sauvegarder dans la DB
    // Pour l'instant, on simule juste
    const session = {
      id: `sess-${Date.now()}`,
      studentId: 'user-001', // En prod: from auth
      courseId,
      type,
      score,
      maxScore,
      duration,
      percentage: Math.round((score / maxScore) * 100),
      timestamp: new Date().toISOString(),
      details: details || [],
      createdAt: new Date().toISOString(),
    };

    // Log pour debug
    console.log(' Session sauvegardée:', session);

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      message: 'Session sauvegardée avec succès',
      data: session,
    });
  } catch (error) {
    console.error(' Erreur save session:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la sauvegarde' },
      { status: 500 }
    );
  }
}
