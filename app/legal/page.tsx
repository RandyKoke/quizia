'use client';

export default function LegalPage() {
  const currentDate = new Date().toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12 sm:mb-16 animate-fadeIn">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 gradient-text">
            Mentions Légales & RGPD
          </h1>
          <p className="text-gray-600 text-base sm:text-lg animate-slideUp">
            Dernière mise à jour : {currentDate}
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-8 sm:space-y-12">
          {/* Section 1: Informations légales */}
          <section
            className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-slideUp"
            style={{ animationDelay: '0ms' }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              1. Informations légales
            </h2>
            <div className="space-y-4 text-gray-700">
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <strong className="text-gray-900 min-w-fit">Nom :</strong>
                <span>QuizIA</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <strong className="text-gray-900 min-w-fit">Forme juridique :</strong>
                <span>Plateforme d'apprentissage en ligne</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <strong className="text-gray-900 min-w-fit">Email :</strong>
                <span className="text-purple-600">contact@quizia.com</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                <strong className="text-gray-900 min-w-fit">Pays :</strong>
                <span>Belgique</span>
              </div>
            </div>
          </section>

          {/* Section 2: RGPD */}
          <section
            className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-slideUp"
            style={{ animationDelay: '100ms' }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6" id="rgpd">
              2. Protection des données (RGPD)
            </h2>
            <div className="space-y-6 text-gray-700">
              <p>
                <strong className="text-gray-900">Responsable du traitement :</strong>{' '}
                QuizIA s'engage à respecter la réglementation RGPD (Règlement Général sur la
                Protection des Données).
              </p>

              <div>
                <strong className="text-gray-900 block mb-3">Données collectées :</strong>
                <ul className="list-disc list-inside space-y-2 ml-0 sm:ml-4">
                  <li>Nom et email (inscription)</li>
                  <li>Mot de passe hashé (sécurisé)</li>
                  <li>Progression et résultats aux exercices</li>
                  <li>Logs d'utilisation de l'IA</li>
                  <li>Adresse IP (analytics)</li>
                </ul>
              </div>

              <div>
                <strong className="text-gray-900 block mb-3">Durée de conservation :</strong>
                <p>
                  Les données sont conservées pendant la durée de votre compte. Vous pouvez
                  demander leur suppression à tout moment.
                </p>
              </div>

              <div>
                <strong className="text-gray-900 block mb-3">Vos droits :</strong>
                <ul className="list-disc list-inside space-y-2 ml-0 sm:ml-4">
                  <li>Droit d'accès à vos données</li>
                  <li>Droit de modification de vos données</li>
                  <li>Droit à l'oubli (suppression complète)</li>
                  <li>Droit à la portabilité des données</li>
                  <li>Droit d'opposition au traitement</li>
                </ul>
              </div>

              <p className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                Pour exercer vos droits, contactez :
                <strong className="block text-purple-600 mt-2">privacy@quizia.com</strong>
              </p>
            </div>
          </section>

          {/* Section 3: Conditions d'utilisation */}
          <section
            className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-slideUp"
            style={{ animationDelay: '200ms' }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              3. Conditions d'utilisation
            </h2>
            <div className="space-y-4 text-gray-700">
              <p>
                L'utilisation de QuizIA est soumise à nos conditions d'utilisation. En vous
                inscrivant, vous acceptez :
              </p>
              <ul className="list-disc list-inside space-y-2 ml-0 sm:ml-4">
                <li>Les conditions d'utilisation de notre plateforme</li>
                <li>La politique de confidentialité</li>
                <li>L'utilisation d'IA pour générer vos exercices</li>
                <li>Le traitement de vos données personnelles</li>
              </ul>
            </div>
          </section>

          {/* Section 4: Limitation de responsabilité */}
          <section
            className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-slideUp"
            style={{ animationDelay: '300ms' }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              4. Limitation de responsabilité
            </h2>
            <div className="space-y-4 text-gray-700">
              <p>QuizIA fournit la plateforme "en l'état". Nous ne garantissons pas :</p>
              <ul className="list-disc list-inside space-y-2 ml-0 sm:ml-4">
                <li>L'exactitude complète des réponses de l'IA</li>
                <li>L'absence d'interruptions de service</li>
                <li>Une amélioration garantie des résultats scolaires</li>
                <li>L'absence de bugs ou d'erreurs</li>
              </ul>
              <p className="border-l-4 border-red-500 pl-4 mt-4">
                QuizIA ne peut être tenue responsable des dommages indirects ou directs
                résultant de l'utilisation de la plateforme.
              </p>
            </div>
          </section>

          {/* Section 5: Cookies */}
          <section
            className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-slideUp"
            style={{ animationDelay: '400ms' }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              5. Cookies et traceurs
            </h2>
            <div className="space-y-4 text-gray-700">
              <p>QuizIA utilise les cookies pour :</p>
              <ul className="list-disc list-inside space-y-2 ml-0 sm:ml-4">
                <li>Maintenir votre session connectée</li>
                <li>Analyser l'utilisation de la plateforme (Google Analytics)</li>
                <li>Améliorer l'expérience utilisateur</li>
                <li>Vous proposer du contenu personnalisé</li>
              </ul>
              <p className="mt-4 text-sm">
                Vous pouvez désactiver les cookies dans les paramètres de votre navigateur.
                Cependant, certaines fonctionnalités pourraient être affectées.
              </p>
            </div>
          </section>

          {/* Section 6: Contact */}
          <section
            className="bg-gradient-to-r from-purple-100 via-pink-100 to-red-100 rounded-2xl p-6 sm:p-8 border border-purple-200 animate-slideUp"
            style={{ animationDelay: '500ms' }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              6. Contact & Support
            </h2>
            <div className="space-y-4">
              <p className="text-gray-700">
                Pour toute question concernant ces mentions légales ou nos conditions, veuillez
                nous contacter :
              </p>
              <div className="space-y-3 text-gray-700">
                <p>
                  <strong className="text-purple-600">Email principal :</strong>{' '}
                  <a href="mailto:contact@quizia.com" className="text-purple-600 hover:underline">
                    contact@quizia.com
                  </a>
                </p>
                <p>
                  <strong className="text-purple-600">Email RGPD :</strong>{' '}
                  <a href="mailto:privacy@quizia.com" className="text-purple-600 hover:underline">
                    privacy@quizia.com
                  </a>
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Back Button */}
        <div className="mt-12 sm:mt-16 text-center animate-slideUp" style={{ animationDelay: '600ms' }}>
          <a
            href="/"
            className="inline-block px-6 py-3 text-purple-600 hover:text-purple-700 font-semibold transition-colors"
          >
            ← Retour à l'accueil
          </a>
        </div>
      </div>
    </div>
  );
}