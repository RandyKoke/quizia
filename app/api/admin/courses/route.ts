// app/api/admin/courses/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface CoursePayload {
  name: string;
  icon: string;
  description: string;
  modules: number;
}

// Mock database
let courses = [
  {
    id: 'math',
    name: 'Mathématiques',
    icon: '📐',
    description: 'Algèbre, géométrie et calcul',
    modules: 3,
    quizzes: 20,
    exercises: 50,
    studentsEnrolled: 1200,
    averageScore: 72.5,
    completionRate: 65,
    createdAt: '2024-01-15',
    updatedAt: '2024-12-20',
  },
  {
    id: 'french',
    name: 'Français',
    icon: '📖',
    description: 'Grammaire, littérature et écriture',
    modules: 2,
    quizzes: 15,
    exercises: 35,
    studentsEnrolled: 980,
    averageScore: 68.3,
    completionRate: 58,
    createdAt: '2024-01-20',
    updatedAt: '2024-12-19',
  },
];

// GET : Récupérer tous les cours
export async function GET(request: NextRequest) {
  try {
    const courseId = request.nextUrl.searchParams.get('courseId');

    if (courseId) {
      // Récupérer un cours spécifique
      const course = courses.find((c) => c.id === courseId);
      if (!course) {
        return NextResponse.json({ error: 'Cours non trouvé' }, { status: 404 });
      }
      return NextResponse.json(course);
    }

    // Récupérer tous les cours
    return NextResponse.json(courses);
  } catch (error) {
    console.error('❌ Erreur GET courses:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des cours' },
      { status: 500 }
    );
  }
}

// POST : Créer un nouveau cours
export async function POST(request: NextRequest) {
  try {
    const body: CoursePayload = await request.json();
    const { name, icon, description, modules } = body;

    // Validation
    if (!name?.trim() || !icon?.trim() || !description?.trim() || !modules) {
      return NextResponse.json(
        { error: 'Paramètres invalides ou manquants' },
        { status: 400 }
      );
    }

    // Créer le nouveau cours
    const newCourse = {
      id: `course-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      icon: icon.trim(),
      description: description.trim(),
      modules,
      quizzes: 0,
      exercises: 0,
      studentsEnrolled: 0,
      averageScore: 0,
      completionRate: 0,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };

    courses.push(newCourse);

    console.log('✅ Cours créé:', newCourse.id);

    return NextResponse.json({
      success: true,
      courseId: newCourse.id,
      message: 'Cours créé avec succès',
      data: newCourse,
    });
  } catch (error) {
    console.error('❌ Erreur POST course:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la création du cours' },
      { status: 500 }
    );
  }
}

// PUT : Mettre à jour un cours
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { courseId, ...updates } = body;

    if (!courseId) {
      return NextResponse.json(
        { error: 'courseId manquant' },
        { status: 400 }
      );
    }

    const courseIndex = courses.findIndex((c) => c.id === courseId);
    if (courseIndex === -1) {
      return NextResponse.json(
        { error: 'Cours non trouvé' },
        { status: 404 }
      );
    }

    // Mettre à jour le cours
    courses[courseIndex] = {
      ...courses[courseIndex],
      ...updates,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    console.log('✅ Cours mis à jour:', courseId);

    return NextResponse.json({
      success: true,
      message: 'Cours mis à jour avec succès',
      data: courses[courseIndex],
    });
  } catch (error) {
    console.error('❌ Erreur PUT course:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la mise à jour du cours' },
      { status: 500 }
    );
  }
}

// DELETE : Supprimer un cours
export async function DELETE(request: NextRequest) {
  try {
    const courseId = request.nextUrl.searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json(
        { error: 'courseId manquant' },
        { status: 400 }
      );
    }

    const courseIndex = courses.findIndex((c) => c.id === courseId);
    if (courseIndex === -1) {
      return NextResponse.json(
        { error: 'Cours non trouvé' },
        { status: 404 }
      );
    }

    const deletedCourse = courses[courseIndex];
    courses = courses.filter((c) => c.id !== courseId);

    console.log('✅ Cours supprimé:', courseId);

    return NextResponse.json({
      success: true,
      message: 'Cours supprimé avec succès',
      data: deletedCourse,
    });
  } catch (error) {
    console.error('❌ Erreur DELETE course:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la suppression du cours' },
      { status: 500 }
    );
  }
}
