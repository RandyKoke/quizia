'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function HomePage() {
  const { data: session } = useSession();

  return (
    <div className="w-full">
      {/* HERO SECTION */}
      <section className="relative min-h-[calc(100vh-64px)] flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden pt-20 sm:pt-0">
        {/* Animated Background Blurs */}
        <div className="absolute top-10 left-5 sm:left-10 w-64 sm:w-80 h-64 sm:h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div
          className="absolute bottom-10 right-5 sm:right-10 w-64 sm:w-80 h-64 sm:h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 w-64 sm:w-80 h-64 sm:h-80 bg-red-300 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"
          style={{ animationDelay: '4s' }}
        ></div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center animate-fadeIn">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 sm:mb-8 leading-tight">
            <span className="gradient-text block">Apprends Plus Vite</span>
            <span className="text-gray-900 block mt-2">Avec IA</span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-gray-600 mb-8 sm:mb-12 leading-relaxed max-w-2xl mx-auto px-2">
            QuizIA adapte chaque exercice à ton niveau. Progresse rapidement avec une IA qui comprend tes besoins.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 px-2">
            {session ? (
              <Link
                href="/dashboard"
                className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-bold text-base sm:text-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 inline-block text-center"
              >
                Aller au Dashboard →
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/register"
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-bold text-base sm:text-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 inline-block text-center"
                >
                  Commencer Gratuitement →
                </Link>
                <Link
                  href="/auth/login"
                  className="px-6 sm:px-8 py-3 sm:py-4 border-2 border-gray-300 text-gray-900 rounded-xl font-bold text-base sm:text-lg hover:border-purple-500 hover:bg-purple-50 transition-all duration-300 inline-block text-center"
                >
                  Se Connecter
                </Link>
              </>
            )}
          </div>

          {/* Social Proof */}
          <p className="text-gray-500 text-sm sm:text-base animate-slideUp" style={{ animationDelay: '300ms' }}>
            ✨ Rejoins 1000+ étudiants déjà en train d'apprendre avec QuizIA
          </p>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900 animate-fadeIn">
            Pourquoi QuizIA ?
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 animate-slideUp">
            Une plateforme d'apprentissage révolutionnaire
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {[
            {
              icon: '🎯',
              title: 'Adaptatif',
              description: 'Chaque exercice s\'adapte à ton niveau et à ta progression',
              delay: '0ms',
            },
            {
              icon: '⚡',
              title: 'Rapide',
              description: 'Progresse plus vite avec des exercices optimisés pour toi',
              delay: '100ms',
            },
            {
              icon: '🧠',
              title: 'Intelligent',
              description: 'IA avancée qui comprend tes erreurs et t\'aide à progresser',
              delay: '200ms',
            },
            {
              icon: '📊',
              title: 'Suivi',
              description: 'Visualise ta progression avec des statistiques détaillées',
              delay: '300ms',
            },
            {
              icon: '🎓',
              title: 'Complet',
              description: 'Tous les sujets : Maths, Français, Anglais, Physique',
              delay: '400ms',
            },
            {
              icon: '🚀',
              title: 'Moderne',
              description: 'Interface fluide et moderne pour une meilleure expérience',
              delay: '500ms',
            },
          ].map((feature, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-8 bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-purple-200 transform hover:-translate-y-2 animate-slideUp"
              style={{ animationDelay: feature.delay }}
            >
              <div className="text-4xl sm:text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2 text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 text-sm sm:text-base">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-purple-100 via-pink-100 to-red-100 rounded-3xl max-w-6xl mx-auto my-12 sm:my-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8 text-center">
          {[
            { number: '1000+', label: 'Étudiants actifs' },
            { number: '50K+', label: 'Exercices générés' },
            { number: '95%', label: 'Satisfaction' },
          ].map((stat, idx) => (
            <div key={idx} className="animate-slideUp" style={{ animationDelay: `${idx * 100}ms` }}>
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-purple-600 mb-2">
                {stat.number}
              </div>
              <p className="text-gray-700 text-sm sm:text-base">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-3xl p-8 sm:p-12 md:p-16 text-center text-white shadow-2xl animate-slideUp">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
            Prêt à commencer ?
          </h2>
          <p className="text-base sm:text-lg md:text-xl mb-8 sm:mb-10 opacity-90 max-w-2xl mx-auto">
            Crée un compte gratuitement et commence à apprendre avec IA dès maintenant. Aucune carte bancaire requise.
          </p>
          {!session && (
            <Link
              href="/auth/register"
              className="inline-block px-8 py-4 bg-white text-purple-600 rounded-xl font-bold text-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
            >
              S'inscrire Gratuitement →
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}