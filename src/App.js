import React, { useState, useEffect } from 'react';
import { Search, ChefHat, Globe, Utensils, ExternalLink } from 'lucide-react';

export default function RecipeFinderApp() {
  const [searchTerm, setSearchTerm] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState(null);
  const [showJson, setShowJson] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchRandomRecipes();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/categories.php');
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchRandomRecipes = async () => {
    setLoading(true);
    try {
      const promises = Array(8).fill().map(() => 
        fetch('https://www.themealdb.com/api/json/v1/1/random.php').then(r => r.json())
      );
      const results = await Promise.all(promises);
      const meals = results.map(r => r.meals[0]).filter(Boolean);
      setRecipes(meals);
      setApiResponse(results[0]);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const searchRecipes = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${searchTerm}`);
      const data = await response.json();
      setRecipes(data.meals || []);
      setApiResponse(data);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const filterByCategory = async (category) => {
    setSelectedCategory(category);
    setLoading(true);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
      const data = await response.json();
      setRecipes(data.meals || []);
      setApiResponse(data);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const fetchRecipeDetails = async (id) => {
    setLoading(true);
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
      const data = await response.json();
      setSelectedRecipe(data.meals[0]);
      setApiResponse(data);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  const getIngredients = (recipe) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = recipe[`strIngredient${i}`];
      const measure = recipe[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push(`${measure} ${ingredient}`);
      }
    }
    return ingredients;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ChefHat className="w-8 h-8 text-orange-600" />
              <h1 className="text-3xl font-bold text-gray-800">Recipe Finder</h1>
            </div>
            <button
              onClick={() => setShowJson(!showJson)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
            >
              {showJson ? 'Ocultar' : 'Ver'} JSON
            </button>
          </div>
          
          {/* Search Bar */}
          <form onSubmit={searchRecipes} className="mt-4">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar recetas... (ej: pasta, chicken, cake)"
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-medium"
              >
                Buscar
              </button>
            </div>
          </form>

          {/* Categories */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={fetchRandomRecipes}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                !selectedCategory ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Todas
            </button>
            {categories.slice(0, 8).map((cat) => (
              <button
                key={cat.idCategory}
                onClick={() => filterByCategory(cat.strCategory)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                  selectedCategory === cat.strCategory ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {cat.strCategory}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* JSON Response */}
        {showJson && apiResponse && (
          <div className="mb-6 bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto max-h-96">
            <h3 className="text-white font-bold mb-2">API Response (JSON):</h3>
            <pre className="text-xs">{JSON.stringify(apiResponse, null, 2)}</pre>
          </div>
        )}

        {/* Recipe Details Modal */}
        {selectedRecipe && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-xl max-w-4xl w-full my-8">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-3xl font-bold text-gray-800">{selectedRecipe.strMeal}</h2>
                  <button
                    onClick={() => setSelectedRecipe(null)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <img
                      src={selectedRecipe.strMealThumb}
                      alt={selectedRecipe.strMeal}
                      className="w-full rounded-lg shadow-lg"
                    />
                    <div className="mt-4 flex gap-4">
                      <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                        {selectedRecipe.strCategory}
                      </span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium flex items-center gap-1">
                        <Globe className="w-4 h-4" />
                        {selectedRecipe.strArea}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                      <Utensils className="w-5 h-5" />
                      Ingredientes
                    </h3>
                    <ul className="space-y-2 mb-4">
                      {getIngredients(selectedRecipe).map((ing, idx) => (
                        <li key={idx} className="text-gray-700 flex items-start">
                          <span className="text-orange-500 mr-2">•</span>
                          {ing}
                        </li>
                      ))}
                    </ul>

                    {selectedRecipe.strYoutube && (
                      <a
                        href={selectedRecipe.strYoutube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Ver en YouTube
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-xl font-bold mb-3">Instrucciones</h3>
                  <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                    {selectedRecipe.strInstructions}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Cargando recetas...</p>
          </div>
        )}

        {/* Recipes Grid */}
        {!loading && recipes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recipes.map((recipe) => (
              <div
                key={recipe.idMeal}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition cursor-pointer transform hover:scale-105"
                onClick={() => fetchRecipeDetails(recipe.idMeal)}
              >
                <img
                  src={recipe.strMealThumb}
                  alt={recipe.strMeal}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2">
                    {recipe.strMeal}
                  </h3>
                  {recipe.strCategory && (
                    <span className="inline-block px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full">
                      {recipe.strCategory}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && recipes.length === 0 && (
          <div className="text-center py-12">
            <ChefHat className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No se encontraron recetas</p>
          </div>
        )}
      </main>

      {/* API Info */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-600">
            <p className="font-medium mb-2">API Endpoints utilizados:</p>
            <ul className="space-y-1 text-xs">
              <li>GET https://www.themealdb.com/api/json/v1/1/search.php?s=QUERY</li>
              <li>GET https://www.themealdb.com/api/json/v1/1/filter.php?c=CATEGORY</li>
              <li>GET https://www.themealdb.com/api/json/v1/1/lookup.php?i=ID</li>
              <li>GET https://www.themealdb.com/api/json/v1/1/random.php</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
