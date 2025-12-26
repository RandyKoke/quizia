import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    console.log('[API Register] ===== DÉBUT =====');
    console.log('[API Register] Requête reçue');
    
    // On essaie ici de parser le JSON
    console.log('[API Register] Lecture du body JSON...');
    const body = await request.json();
    console.log('[API Register] Body reçu:', { email: body.email, name: body.name });
    
    const { email, name, password } = body;

    // Validations
    console.log('[API Register] Validation des champs...');
    if (!email || !name || !password) {
      console.log('[API Register] ❌ Validation échouée: champs manquants');
      return NextResponse.json(
        { message: 'Email, nom et mot de passe requis' },
        { status: 400 }
      );
    }

    console.log('[API Register] Email:', email);
    console.log('[API Register] Name:', name);
    console.log('[API Register] Password length:', password.length);

    if (password.length < 6) {
      console.log('[API Register] !!! Validation échouée: mot de passe trop court');
      return NextResponse.json(
        { message: 'Le mot de passe doit contenir au moins 6 caractères' },
        { status: 400 }
      );
    }

    console.log('[API Register] Validation OK, appel createUser...');
    
    // Crée l'utilisateur
    console.log('[API Register] Création de l\'utilisateur...');
    const user = await createUser(email, password, name, 'student');
    
    console.log('[API Register] Utilisateur créé avec succès:', user.id);

    return NextResponse.json(
      { 
        message: 'Utilisateur créé avec succès', 
        user: { id: user.id, email: user.email, name: user.name } 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('');
    console.error('[API Register]  ===== ERREUR ATTRAPÉE =====');
    console.error('[API Register] Type d\'erreur:', typeof error);
    console.error('[API Register] Message:', error instanceof Error ? error.message : String(error));
    console.error('[API Register] Stack complet:', error instanceof Error ? error.stack : 'N/A');
    console.error('[API Register] Erreur complète:', JSON.stringify(error, null, 2));
    console.error('');

    const errorMessage =
      error instanceof Error ? error.message : 'Erreur lors de l\'inscription';
    
    return NextResponse.json(
      { message: errorMessage },
      { status: 400 }
    );
  }
}
