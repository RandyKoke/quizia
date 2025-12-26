'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

interface Course {
  id: string;
  name: string;
  icon: string;
  description: string;
  modules: number;
  quizzes: number;
  exercises: number;
  studentsEnrolled: number;
  averageScore: number;
  completionRate: number;
  createdAt: string;
  updatedAt: string;
}

interface FormData {
  name: string;
  icon: string;
  description: string;
  modules: number;
}

const mockCourses: Course[] = [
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
  {
    id: 'english',
    name: 'Anglais',
    icon: '🌐',
    description: 'Vocabulaire, grammaire et prononciation',
    modules: 3,
    quizzes: 25,
    exercises: 60,
    studentsEnrolled: 1500,
    averageScore: 85.2,
    completionRate: 82,
    createdAt: '2024-01-10',
    updatedAt: '2024-12-21',
  },
  {
    id: 'physics',
    name: 'Physique',
    icon: '⚛️',
    description: 'Mécanique, électricité et optique',
    modules: 2,
    quizzes: 18,
    exercises: 45,
    studentsEnrolled: 890,
    averageScore: 71.8,
    completionRate: 61,
    createdAt: '2024-02-01',
    updatedAt: '2024-12-18',
  },
];

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    icon: '',
    description: '',
    modules: 1,
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // En prod: const response = await fetch('/api/admin/courses');
        // const data = await response.json();
        setCourses(mockCourses);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
        console.error('❌ Erreur fetch courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'modules' ? parseInt(value) || 1 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.icon.trim() || !formData.description.trim()) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    try {
      if (editingId) {
        // Update
        setCourses((prev) =>
          prev.map((c) =>
            c.id === editingId
              ? {
                  ...c,
                  ...formData,
                  updatedAt: new Date().toISOString().split('T')[0],
                }
              : c
          )
        );
      } else {
        // Create
        const newCourse: Course = {
          id: `course-${Date.now()}`,
          ...formData,
          quizzes: 0,
          exercises: 0,
          studentsEnrolled: 0,
          averageScore: 0,
          completionRate: 0,
          createdAt: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString().split('T')[0],
        };
        setCourses((prev) => [newCourse, ...prev]);
      }

      setShowModal(false);
      setEditingId(null);
      setFormData({
        name: '',
        icon: '',
        description: '',
        modules: 1,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
      console.error('❌ Erreur submit:', err);
    }
  };

  const handleEdit = (course: Course) => {
    setFormData({
      name: course.name,
      icon: course.icon,
      description: course.description,
      modules: course.modules,
    });
    setEditingId(course.id);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) return;

    try {
      setCourses((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression');
      console.error('❌ Erreur delete:', err);
    }
  };

  const filteredCourses = courses.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin text-5xl">⏳</div>
          <p className="text-gray-600 font-semibold">Chargement des cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">📚 Gestion des Cours</h1>
              <p className="text-gray-600 mt-1">Créer, modifier et supprimer les cours</p>
            </div>
            <Link
              href="/admin"
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-all"
            >
              ← Dashboard
            </Link>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="courseSearch" className="sr-only">
                Rechercher un cours
              </label>
              <input
                id="courseSearch"
                type="text"
                placeholder="Rechercher un cours..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                aria-label="Rechercher parmi les cours"
              />
            </div>
            <button
              onClick={() => {
                setEditingId(null);
                setFormData({ name: '', icon: '', description: '', modules: 1 });
                setShowModal(true);
              }}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg font-bold hover:shadow-lg transition-all"
              aria-label="Créer un nouveau cours"
            >
              + Créer Cours
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="max-w-7xl mx-auto px-6 mt-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4" role="alert">
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Courses Table */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {filteredCourses.length > 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full" role="table">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">Cours</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">Modules</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">Étudiants</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">Score Moyen</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">Complément</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">Mise à jour</th>
                    <th className="px-6 py-3 text-left text-sm font-bold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCourses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{course.icon}</span>
                          <div>
                            <p className="font-bold text-gray-900">{course.name}</p>
                            <p className="text-xs text-gray-500">{course.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="font-bold text-gray-900">{course.modules}</p>
                          <p className="text-xs text-gray-500">
                            {course.quizzes} quiz, {course.exercises} exos
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{course.studentsEnrolled}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900">{course.averageScore}%</p>
                          <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-500"
                              style={{ width: `${course.averageScore}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900">{course.completionRate}%</p>
                          <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-500"
                              style={{ width: `${course.completionRate}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">{course.updatedAt}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(course)}
                            className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors"
                            aria-label={`Éditer le cours ${course.name}`}
                          >
                            ✏️ Éditer
                          </button>
                          <button
                            onClick={() => handleDelete(course.id)}
                            className="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors"
                            aria-label={`Supprimer le cours ${course.name}`}
                          >
                            🗑️ Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <p className="text-2xl mb-2">📚</p>
            <p className="text-gray-600 font-semibold">Aucun cours trouvé</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingId ? '✏️ Modifier Cours' : '📚 Créer Nouveau Cours'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-900 text-2xl"
                aria-label="Fermer la fenêtre"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4" aria-label="Formulaire de cours">
              <div>
                <label htmlFor="courseName" className="block text-sm font-bold text-gray-700 mb-2">
                  Nom du Cours
                </label>
                <input
                  id="courseName"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ex: Allemand"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  aria-label="Entrez le nom du cours"
                  required
                />
              </div>

              <div>
                <label htmlFor="courseIcon" className="block text-sm font-bold text-gray-700 mb-2">
                  Icône
                </label>
                <input
                  id="courseIcon"
                  type="text"
                  name="icon"
                  value={formData.icon}
                  onChange={handleInputChange}
                  placeholder="Ex: 🇩🇪"
                  maxLength={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  aria-label="Entrez une icône emoji"
                  required
                />
              </div>

              <div>
                <label htmlFor="courseDescription" className="block text-sm font-bold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="courseDescription"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Description du cours..."
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                  aria-label="Entrez la description du cours"
                  required
                />
              </div>

              <div>
                <label htmlFor="courseModules" className="block text-sm font-bold text-gray-700 mb-2">
                  Nombre de Modules
                </label>
                <input
                  id="courseModules"
                  type="number"
                  name="modules"
                  value={formData.modules}
                  onChange={handleInputChange}
                  min="1"
                  max="20"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                  aria-label="Entrez le nombre de modules (entre 1 et 20)"
                  required
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold transition-all"
                  aria-label="Annuler et fermer le formulaire"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg font-bold hover:shadow-lg transition-all"
                  aria-label={editingId ? 'Mettre à jour le cours' : 'Créer le nouveau cours'}
                >
                  {editingId ? 'Mettre à jour' : 'Créer Cours'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
