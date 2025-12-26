'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function PricingPage() {
  const { data: session } = useSession();

  const plans = [
    {
      name: 'Gratuit',
      price: '0 €',
      period: null,
      description: 'Pour commencer',
      features: [
        '✅ 5 exercices par jour',
        '✅ 1 diagnostic par semaine',
        '✅ Suivi de progression basique',
        '❌ Feedback détaillé IA',
        '❌ Support prioritaire',
      ],
      cta: 'Commencer',
      highlighted: false,
    },
    {
      name: 'Pro',
      price: '9,99 €',
      period: '/mois',
      description: 'Pour progresser rapidement',
      features: [
        '✅ Exercices illimitées',
        '✅ Diagnostics illimitées',
        '✅ Suivi détaillé et complet',
        '✅ Feedback détaillé IA',
        '❌ Support prioritaire 24/7',
      ],
      cta: 'Commencer',
      highlighted: true,
    },
    {
      name: 'Premium',
      price: '19,99 €',
      period: '/mois',
      description: 'Expérience complète',
      features: [
        '✅ Exercices illimitées',
        '✅ Diagnostics illimitées',
        '✅ Suivi détaillé et complet',
        '✅ Feedback détaillé IA',
        '✅ Support prioritaire 24/7',
      ],
      cta: 'Commencer',
      highlighted: false,
    },
  ];

  const faqs = [
    {
      q: 'Puis-je changer de plan ?',
      a: 'Oui, vous pouvez changer ou annuler votre abonnement à tout moment sans frais supplémentaires.',
    },
    {
      q: 'Y a-t-il une période d\'essai ?',
      a: 'Le plan Gratuit vous permet de tester QuizIA avec 5 exercices par jour.',
    },
    {
      q: 'Comment fonctionne la facturation ?',
      a: 'La facturation est mensuelle et renouvelée automatiquement. Vous pouvez annuler à tout moment.',
    },
    {
      q: 'Quels sont les modes de paiement ?',
      a: 'Nous acceptons les cartes bancaires (Visa, Mastercard), PayPal, et les virements bancaires.',
    },
    {
      q: 'Puis-je avoir une facture ?',
      a: 'Oui, une facture est générée automatiquement et disponible dans votre espace personnel.',
    },
    {
      q: 'Y a-t-il un engagement minimum ?',
      a: 'Non, vous pouvez vous désabonner à tout moment sans pénalité.',
    },
  ];

  return (
    <div className="min-h-screen py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16 md:mb-20 animate-fadeIn">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 gradient-text">
            Tarification Simple & Transparente
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
            Choisir le plan qui te convient le mieux
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-20">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-6 sm:p-8 transition-all duration-300 transform hover:-translate-y-2 animate-slideUp ${
                plan.highlighted
                  ? 'bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 text-white shadow-2xl scale-100 md:scale-105'
                  : 'bg-white border border-gray-200 text-gray-900 shadow-sm hover:shadow-lg'
              }`}
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              {/* Badge populaire */}
              {plan.highlighted && (
                <div className="mb-4 inline-block px-3 py-1 bg-white/20 rounded-full text-sm font-bold">
                  ⭐ Populaire
                </div>
              )}

              {/* Name & Description */}
              <h3 className="text-2xl sm:text-3xl font-bold mb-2">{plan.name}</h3>
              <p className={`text-sm mb-6 ${plan.highlighted ? 'opacity-90' : 'text-gray-600'}`}>
                {plan.description}
              </p>

              {/* Price */}
              <div className="mb-8">
                <span className="text-4xl sm:text-5xl font-bold">{plan.price}</span>
                {plan.period && (
                  <span className={`text-lg ${plan.highlighted ? 'opacity-90' : 'text-gray-600'}`}>
                    {plan.period}
                  </span>
                )}
              </div>

              {/* CTA Button */}
              <button
                className={`w-full py-3 sm:py-4 rounded-xl font-bold mb-8 transition-all duration-300 hover:shadow-lg ${
                  plan.highlighted
                    ? 'bg-white text-purple-600 hover:bg-gray-100'
                    : 'bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:shadow-lg'
                }`}
              >
                {plan.cta}
              </button>

              {/* Features List */}
              <ul className="space-y-3 sm:space-y-4">
                {plan.features.map((feature, fidx) => (
                  <li key={fidx} className="flex items-start gap-3">
                    <span className="text-lg mt-0.5">{feature.split(' ')[0]}</span>
                    <span className="text-sm sm:text-base">{feature.substring(3)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <section className="mb-16 sm:mb-20 animate-slideUp" style={{ animationDelay: '300ms' }}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center text-gray-900">
            Comparaison des plans
          </h2>
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Fonctionnalités
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-center text-sm font-semibold text-gray-900">
                      Gratuit
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-center text-sm font-semibold text-purple-600">
                      Pro
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-center text-sm font-semibold text-gray-900">
                      Premium
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feature: 'Exercices par jour', free: '5', pro: 'Illimité', premium: 'Illimité' },
                    { feature: 'Diagnostics', free: '1/sem', pro: 'Illimité', premium: 'Illimité' },
                    { feature: 'Suivi de progression', free: 'Basique', pro: 'Détaillé', premium: 'Complet' },
                    { feature: 'Feedback IA détaillé', free: '❌', pro: '✅', premium: '✅' },
                    { feature: 'Support', free: 'Forum', pro: 'Email', premium: '24/7 Prioritaire' },
                    { feature: 'Export de données', free: '❌', pro: '✅', premium: '✅' },
                    { feature: 'Certificats', free: '❌', pro: '✅', premium: '✅' },
                  ].map((row, idx) => (
                    <tr
                      key={idx}
                      className={`border-b border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                    >
                      <td className="px-4 sm:px-6 py-4 text-sm font-medium text-gray-900">
                        {row.feature}
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-center text-sm text-gray-600">
                        {row.free}
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-center text-sm text-purple-600 font-medium">
                        {row.pro}
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-center text-sm text-gray-600">
                        {row.premium}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 sm:p-12 animate-slideUp"
          style={{ animationDelay: '400ms' }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 sm:mb-12 text-center text-gray-900">
            Questions Fréquentes
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {faqs.map((faq, idx) => (
              <div key={idx} className="border-b border-gray-200 pb-6 last:border-b-0">
                <h3 className="text-lg font-bold text-gray-900 mb-3">{faq.q}</h3>
                <p className="text-gray-700 text-sm sm:text-base">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <div className="text-center mt-16 sm:mt-20 animate-slideUp" style={{ animationDelay: '500ms' }}>
          <p className="text-gray-600 mb-6 text-base sm:text-lg">
            Prêt à commencer ton apprentissage avec IA ?
          </p>
          {session ? (
            <Link
              href="/dashboard"
              className="inline-block px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
            >
              Aller au Dashboard →
            </Link>
          ) : (
            <Link
              href="/auth/register"
              className="inline-block px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
            >
              S'inscrire Gratuitement →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}