import { useEffect, useMemo, useState } from "react";
import API from "./api/axios";
import {
  Search, ChefHat, Clock3, Heart, Star, ArrowRight, Plus, Menu, Leaf,
  X, Trash2, ThumbsUp, Pencil, Utensils, Sparkles, RefreshCw,
} from "lucide-react";

const categories = ["All Recipes", "Breakfast", "Lunch", "Dinner", "Dessert", "Vegan"];

const initialRecipes = [
  {
    id: 1, title: "Creamy Garlic Pasta", category: "Lunch", time: 25,
    difficulty: "Easy", author: "Sarah Johnson", rating: "4.9",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900",
    ingredients: ["Pasta", "Garlic", "Cream"],
    instructions: "Boil pasta until tender. Prepare a garlic cream sauce, add the pasta, toss well and serve warm.",
  },
  {
    id: 2, title: "Healthy Avocado Toast", category: "Breakfast", time: 10,
    difficulty: "Easy", author: "Emily Rose", rating: "4.8",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=900",
    ingredients: ["Bread", "Avocado", "Lemon"],
    instructions: "Toast the bread. Mash avocado with lemon juice and a pinch of salt, then spread over the toast.",
  },
  {
    id: 3, title: "Fresh Garden Salad", category: "Vegan", time: 15,
    difficulty: "Easy", author: "David Miller", rating: "4.7",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900",
    ingredients: ["Lettuce", "Tomato", "Cucumber"],
    instructions: "Wash and chop the vegetables. Toss together with your favourite dressing and serve fresh.",
  },
  {
    id: 4, title: "Chocolate Dessert Bowl", category: "Dessert", time: 30,
    difficulty: "Medium", author: "Olivia Smith", rating: "5.0",
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=900",
    ingredients: ["Chocolate", "Milk", "Cocoa"],
    instructions: "Warm the milk, stir in chocolate and cocoa until smooth, pour into bowls and chill before serving.",
  },
  {
    id: 5, title: "Delicious Pancakes", category: "Breakfast", time: 20,
    difficulty: "Easy", author: "Sophia Lee", rating: "4.9",
    image: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=900",
    ingredients: ["Flour", "Milk", "Eggs"],
    instructions: "Whisk the ingredients into a smooth batter. Pour small portions into a warm pan and cook both sides.",
  },
  {
    id: 6, title: "Healthy Veggie Bowl", category: "Dinner", time: 35,
    difficulty: "Medium", author: "James Wilson", rating: "4.8",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900",
    ingredients: ["Rice", "Vegetables", "Sauce"],
    instructions: "Cook the rice, sauté the vegetables and arrange everything in a bowl with your favourite sauce.",
  },
];

const emptyForm = {
  title: "", category: "Breakfast", time: "", difficulty: "Easy",
  image: "", ingredients: "", instructions: "",
};

const fallbackImage =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=900";

const getRecipeKey = (recipe) => recipe?._id || recipe?.id;

function App() {
  const [recipes, setRecipes] = useState(initialRecipes);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Recipes");
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("savora_favorites") || "[]");
    } catch {
      return [];
    }
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [checkedIngredients, setCheckedIngredients] = useState([]);
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [likingId, setLikingId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("savora_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const response = await API.get("/recipes");
      setRecipes(Array.isArray(response.data) ? response.data : []);
      setApiError("");
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          "Unable to connect to the server. Showing sample recipes for now."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time) =>
    typeof time === "number" ? `${time} min` : time || "Time not set";

  const filteredRecipes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return recipes.filter((recipe) => {
      const matchesCategory =
        category === "All Recipes" || recipe.category === category;
      const matchesSearch =
        !query ||
        (recipe.title || "").toLowerCase().includes(query) ||
        (recipe.category || "").toLowerCase().includes(query) ||
        (recipe.ingredients || []).some((item) =>
          String(item).toLowerCase().includes(query)
        );
      return matchesCategory && matchesSearch;
    });
  }, [recipes, search, category]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const openAddForm = () => {
    setEditingRecipe(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
    setMobileMenuOpen(false);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingRecipe(null);
    setForm(emptyForm);
    setError("");
  };

  const buildPayload = () => ({
    title: form.title.trim(),
    category: form.category,
    time: Number(form.time),
    difficulty: form.difficulty,
    image: form.image.trim() || fallbackImage,
    ingredients: form.ingredients
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    instructions: form.instructions.trim(),
  });

  const validateForm = () => {
    const ingredients = form.ingredients
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!form.title.trim() || !form.time || Number(form.time) < 1 ||
        !form.instructions.trim() || ingredients.length === 0) {
      setError("Please complete all required fields and add at least one ingredient.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!validateForm()) return;

    try {
      setSaving(true);
      const response = await API.post("/recipes", {
        ...buildPayload(),
        author: "Community Member",
      });
      setRecipes((prev) => [response.data, ...prev]);
      closeForm();
      setCategory("All Recipes");
      setSearch("");
      setApiError("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Recipe could not be saved. Please check your backend connection."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEditRecipe = (recipe) => {
    if (!recipe?._id) return;
    setEditingRecipe(recipe);
    setForm({
      title: recipe.title || "",
      category: recipe.category || "Breakfast",
      time: String(recipe.time || ""),
      difficulty: recipe.difficulty || "Easy",
      image: recipe.image || "",
      ingredients: (recipe.ingredients || []).join(", "),
      instructions: recipe.instructions || "",
    });
    setSelectedRecipe(null);
    setError("");
    setShowForm(true);
  };

  const handleUpdateRecipe = async (event) => {
    event.preventDefault();
    setError("");
    if (!validateForm() || !editingRecipe?._id) return;

    try {
      setUpdating(true);
      const response = await API.put(
        `/recipes/${editingRecipe._id}`,
        buildPayload()
      );
      setRecipes((prev) =>
        prev.map((recipe) =>
          recipe._id === editingRecipe._id ? response.data : recipe
        )
      );
      setSelectedRecipe((prev) =>
        prev?._id === editingRecipe._id ? response.data : prev
      );
      closeForm();
      setApiError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update this recipe."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (recipe) => {
    if (!recipe?._id) {
      setApiError("Only recipes saved on the server can be deleted.");
      return;
    }
    if (!window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) return;

    try {
      setDeletingId(recipe._id);
      await API.delete(`/recipes/${recipe._id}`);
      setRecipes((prev) => prev.filter((item) => item._id !== recipe._id));
      setSelectedRecipe((prev) =>
        prev?._id === recipe._id ? null : prev
      );
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Recipe could not be deleted."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleLike = async (recipeId) => {
    if (!recipeId) return;
    try {
      setLikingId(recipeId);
      const response = await API.patch(`/recipes/${recipeId}/like`);
      setRecipes((prev) =>
        prev.map((recipe) =>
          recipe._id === recipeId ? response.data : recipe
        )
      );
      setSelectedRecipe((prev) =>
        prev?._id === recipeId ? response.data : prev
      );
      setApiError("");
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Unable to like this recipe."
      );
    } finally {
      setLikingId(null);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!commentName.trim() || !commentText.trim() || !selectedRecipe?._id) return;

    try {
      setCommentLoading(true);
      const response = await API.post(
        `/recipes/${selectedRecipe._id}/comments`,
        { name: commentName.trim(), text: commentText.trim() }
      );
      setRecipes((prev) =>
        prev.map((recipe) =>
          recipe._id === selectedRecipe._id ? response.data : recipe
        )
      );
      setSelectedRecipe(response.data);
      setCommentText("");
      setApiError("");
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Unable to add your comment."
      );
    } finally {
      setCommentLoading(false);
    }
  };

  const toggleIngredient = (ingredient) => {
    setCheckedIngredients((prev) =>
      prev.includes(ingredient)
        ? prev.filter((item) => item !== ingredient)
        : [...prev, ingredient]
    );
  };

  const openRecipe = (recipe) => {
    setSelectedRecipe(recipe);
    setCheckedIngredients([]);
    setCommentText("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeRecipe = () => {
    setSelectedRecipe(null);
    setCheckedIngredients([]);
  };

  const inputClass =
    "w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100";
  const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="min-h-screen bg-[#fffdf9] text-stone-800">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 border-b border-orange-100/80 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-none items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={() => { closeRecipe(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="flex items-center gap-3"
            aria-label="Go to home"
          >
            <span className="rounded-2xl bg-orange-500 p-2.5 text-white shadow-md shadow-orange-200">
              <ChefHat size={25} />
            </span>
            <span className="text-xl font-black tracking-tight">
              Recipe<span className="text-orange-500">Share</span>
            </span>
          </button>

          <div className="hidden items-center gap-8 text-sm font-semibold text-stone-600 md:flex">
            <a href="#home" className="transition hover:text-orange-500">Home</a>
            <a href="#recipes" className="transition hover:text-orange-500">Explore recipes</a>
            <a href="#about" className="transition hover:text-orange-500">About</a>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={openAddForm} className={`${primaryButton} hidden sm:inline-flex`}>
              <Plus size={17} /> Share a recipe
            </button>
            <button
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-xl border border-stone-200 p-2.5 text-stone-700 md:hidden"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="border-t border-orange-100 bg-white px-4 py-4 sm:px-6 lg:px-8 md:hidden">
            <div className="mx-auto flex max-w-none flex-col gap-4 text-sm font-semibold">
              <a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
              <a href="#recipes" onClick={() => setMobileMenuOpen(false)}>Explore recipes</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
              <button onClick={openAddForm} className="text-left font-bold text-orange-600">
                + Share a recipe
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Recipe details view */}
      {selectedRecipe ? (
        <main className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8 md:py-14">
          <div className="mx-auto max-w-none">
            <button
              onClick={closeRecipe}
              className="mb-7 inline-flex items-center gap-2 rounded-full bg-orange-50 px-5 py-3 text-sm font-bold text-orange-700 transition hover:bg-orange-100"
            >
              <ArrowRight className="rotate-180" size={17} /> Back to recipes
            </button>

            <article className="overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-xl shadow-orange-100/40">
              <img
                src={selectedRecipe.image || fallbackImage}
                onError={(event) => { event.currentTarget.src = fallbackImage; }}
                alt={selectedRecipe.title}
                className="h-72 w-full object-cover md:h-[430px]"
              />
              <div className="p-6 md:p-10">
                <span className="rounded-full bg-orange-50 px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-orange-600">
                  {selectedRecipe.category}
                </span>
                <h1 className="mt-5 text-3xl font-black tracking-tight md:text-5xl">
                  {selectedRecipe.title}
                </h1>
                <p className="mt-3 text-sm text-stone-500">
                  Shared by {selectedRecipe.author || "Community member"}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3 border-y border-stone-100 py-5 text-sm">
                  <span className="inline-flex items-center gap-2 rounded-full bg-stone-50 px-4 py-2">
                    <Clock3 size={17} className="text-orange-500" /> {formatTime(selectedRecipe.time)}
                  </span>
                  <span className="rounded-full bg-green-50 px-4 py-2 font-semibold text-green-700">
                    {selectedRecipe.difficulty || "Easy"}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 font-semibold text-amber-600">
                    <Star size={16} fill="currentColor" /> {selectedRecipe.rating || "New"}
                  </span>
                  {selectedRecipe._id && (
                    <button
                      onClick={() => handleLike(selectedRecipe._id)}
                      disabled={likingId === selectedRecipe._id}
                      className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 font-bold text-orange-700 hover:bg-orange-100 disabled:opacity-50"
                    >
                      <ThumbsUp size={16} />
                      {likingId === selectedRecipe._id ? "Liking..." : `${selectedRecipe.likes || 0} Likes`}
                    </button>
                  )}
                  {selectedRecipe.author === "Community Member" && selectedRecipe._id && (
                    <button
                      onClick={() => handleEditRecipe(selectedRecipe)}
                      className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-4 py-2 font-bold text-stone-700 hover:bg-stone-200"
                    >
                      <Pencil size={15} /> Edit recipe
                    </button>
                  )}
                </div>

                <div className="mt-9 grid gap-10 md:grid-cols-2">
                  <section>
                    <h2 className="mb-2 text-2xl font-black">Ingredients</h2>
                    <p className="mb-5 text-sm text-stone-500">Tick each item as you prepare it.</p>
                    <div className="space-y-3">
                      {(selectedRecipe.ingredients || []).map((ingredient, index) => (
                        <label
                          key={`${ingredient}-${index}`}
                          className="flex cursor-pointer items-center gap-3 rounded-xl border border-stone-100 p-4 transition hover:border-orange-200 hover:bg-orange-50/60"
                        >
                          <input
                            type="checkbox"
                            checked={checkedIngredients.includes(ingredient)}
                            onChange={() => toggleIngredient(ingredient)}
                            className="h-5 w-5 accent-orange-500"
                          />
                          <span className={checkedIngredients.includes(ingredient)
                            ? "text-stone-400 line-through" : "font-medium text-stone-700"}>
                            {ingredient}
                          </span>
                        </label>
                      ))}
                    </div>
                    <p className="mt-4 text-sm font-bold text-orange-600">
                      {checkedIngredients.length} of {(selectedRecipe.ingredients || []).length} ingredients ready
                    </p>
                  </section>

                  <section>
                    <h2 className="mb-5 text-2xl font-black">Cooking instructions</h2>
                    <div className="whitespace-pre-line rounded-2xl bg-[#fff7ef] p-6 leading-8 text-stone-700">
                      {selectedRecipe.instructions || "No instructions have been added yet."}
                    </div>
                    <button
                      onClick={() => toggleFavorite(getRecipeKey(selectedRecipe))}
                      className="mt-6 inline-flex items-center gap-2 rounded-full border border-orange-200 px-5 py-3 text-sm font-bold text-orange-700 transition hover:bg-orange-50"
                    >
                      <Heart
                        size={18}
                        className={favorites.includes(getRecipeKey(selectedRecipe)) ? "fill-orange-500 text-orange-500" : ""}
                      />
                      {favorites.includes(getRecipeKey(selectedRecipe)) ? "Remove favorite" : "Add to favorites"}
                    </button>
                  </section>
                </div>

                <section className="mt-12 border-t border-stone-100 pt-9">
                  <h2 className="mb-6 text-2xl font-black">Community comments</h2>
                  {selectedRecipe._id && (
                    <form onSubmit={handleAddComment} className="mb-8 grid gap-3">
                      <input
                        value={commentName}
                        onChange={(event) => setCommentName(event.target.value)}
                        placeholder="Your name"
                        required
                        maxLength={60}
                        className={inputClass}
                      />
                      <textarea
                        value={commentText}
                        onChange={(event) => setCommentText(event.target.value)}
                        placeholder="Share your thoughts about this recipe..."
                        required
                        rows={3}
                        maxLength={1000}
                        className={inputClass}
                      />
                      <div>
                        <button type="submit" disabled={commentLoading} className={primaryButton}>
                          {commentLoading ? "Posting..." : "Post comment"}
                        </button>
                      </div>
                    </form>
                  )}
                  <div className="space-y-3">
                    {(selectedRecipe.comments || []).length ? (
                      selectedRecipe.comments.map((comment, index) => (
                        <div key={comment._id || index} className="rounded-2xl bg-[#fff7ef] p-5">
                          <p className="font-bold">{comment.name}</p>
                          <p className="mt-2 leading-7 text-stone-600">{comment.text}</p>
                          {comment.createdAt && (
                            <p className="mt-2 text-xs text-stone-400">
                              {new Date(comment.createdAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="rounded-xl bg-stone-50 p-5 text-sm text-stone-500">
                        No comments yet. Be the first to share your thoughts!
                      </p>
                    )}
                  </div>
                </section>
              </div>
            </article>
          </div>
        </main>
      ) : (
        <>
          {/* Hero */}
          <header id="home" className="relative overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pt-16 lg:px-8 md:pb-24 md:pt-24">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-100/70 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-amber-100/60 blur-3xl" />
            <div className="relative mx-auto grid max-w-none items-center gap-12 md:grid-cols-2">
              <div>
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-700 shadow-sm">
                  <Sparkles size={15} /> Made with love, shared with everyone
                </div>
                <h1 className="max-w-2xl text-5xl font-black leading-[1.08] tracking-tight md:text-7xl">
                  Good food.
                  <span className="block text-orange-500">Great stories.</span>
                  Shared recipes.
                </h1>
                <p className="mt-6 max-w-lg text-base leading-8 text-stone-500 md:text-lg">
                  Find something delicious to make, save the dishes you love,
                  and share your own kitchen favourites with our community.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#recipes" className={primaryButton}>
                    Explore recipes <ArrowRight size={18} />
                  </a>
                  <button onClick={openAddForm} className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold text-stone-700 transition hover:border-orange-200 hover:text-orange-600">
                    <Plus size={17} /> Share yours
                  </button>
                </div>
                <div className="mt-11 flex flex-wrap gap-8 border-t border-orange-100 pt-7">
                  <div><p className="text-2xl font-black">Fresh</p><p className="mt-1 text-xs text-stone-500">Ideas every day</p></div>
                  <div><p className="text-2xl font-black">Simple</p><p className="mt-1 text-xs text-stone-500">Step-by-step recipes</p></div>
                  <div><p className="text-2xl font-black">Together</p><p className="mt-1 text-xs text-stone-500">A food-loving community</p></div>
                </div>
              </div>
              <div className="relative">
                <div className="absolute -inset-4 rounded-[2.5rem] bg-orange-100/70 rotate-3" />
                <img
                  src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1200"
                  onError={(event) => { event.currentTarget.src = fallbackImage; }}
                  alt="A colourful, freshly prepared healthy meal"
                  className="relative h-[350px] w-full rounded-[2rem] object-cover shadow-2xl md:h-[510px]"
                />
                <div className="absolute -bottom-6 left-5 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xl md:left-[-2rem]">
                  <span className="rounded-xl bg-orange-100 p-3 text-orange-600"><Utensils size={22} /></span>
                  <div><p className="text-sm font-extrabold">Made for food lovers</p><p className="text-xs text-stone-500">Discover your next favourite</p></div>
                </div>
              </div>
            </div>
          </header>

          {/* Recipe collection */}
          <section id="recipes" className="bg-[#fff8f1] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 md:py-24">
            <div className="mx-auto max-w-none">
              <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-orange-600">The recipe collection</p>
                  <h2 className="text-3xl font-black tracking-tight md:text-4xl">Find your next favourite</h2>
                  <p className="mt-3 text-sm text-stone-500">Something delicious is always cooking.</p>
                </div>
                <p className="text-sm font-semibold text-stone-500">
                  {filteredRecipes.length} {filteredRecipes.length === 1 ? "recipe" : "recipes"} found
                </p>
              </div>

              <div className="mx-auto mb-6 flex max-w-none items-center gap-3 rounded-2xl border border-orange-100 bg-white px-5 py-4 shadow-sm focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-100">
                <Search size={20} className="shrink-0 text-orange-500" />
                <input
                  type="search"
                  placeholder="Search by recipe, category or ingredient..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400"
                />
                {search && (
                  <button onClick={() => setSearch("")} aria-label="Clear search" className="text-stone-400 hover:text-stone-700">
                    <X size={18} />
                  </button>
                )}
              </div>

              <div className="mb-9 flex flex-wrap gap-2">
                {categories.map((item) => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                      category === item
                        ? "bg-orange-500 text-white shadow-md shadow-orange-200"
                        : "border border-stone-200 bg-white text-stone-600 hover:border-orange-200 hover:text-orange-600"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {apiError && (
                <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                  <p>{apiError}</p>
                  <button onClick={fetchRecipes} className="inline-flex items-center gap-2 font-bold underline">
                    <RefreshCw size={15} /> Try again
                  </button>
                </div>
              )}

              {loading ? (
                <div className="grid min-h-56 place-items-center">
                  <div className="text-center">
                    <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
                    <p className="text-sm font-semibold text-stone-500">Loading delicious recipes...</p>
                  </div>
                </div>
              ) : filteredRecipes.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredRecipes.map((recipe) => {
                    const recipeKey = getRecipeKey(recipe);
                    const isFavorite = favorites.includes(recipeKey);
                    return (
                      <article
                        key={recipeKey}
                        className="group overflow-hidden rounded-[1.6rem] border border-orange-100/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-orange-100/70"
                      >
                        <button onClick={() => openRecipe(recipe)} className="relative block w-full overflow-hidden text-left">
                          <img
                            src={recipe.image || fallbackImage}
                            onError={(event) => { event.currentTarget.src = fallbackImage; }}
                            alt={recipe.title}
                            loading="lazy"
                            className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-1.5 text-xs font-extrabold text-orange-700 shadow-sm">
                            {recipe.category}
                          </span>
                        </button>
                        <button
                          onClick={() => toggleFavorite(recipeKey)}
                          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                          className="absolute"
                          style={{ display: "none" }}
                        />
                        <div className="p-5">
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-500">
                              <Star size={15} fill="currentColor" /> {recipe.rating || "New"}
                            </span>
                            <span className="truncate text-xs text-stone-400">By {recipe.author || "Community member"}</span>
                          </div>
                          <div className="flex items-start justify-between gap-3">
                            <button onClick={() => openRecipe(recipe)} className="text-left">
                              <h3 className="text-lg font-black leading-snug transition group-hover:text-orange-600">
                                {recipe.title}
                              </h3>
                            </button>
                            <button
                              onClick={() => toggleFavorite(recipeKey)}
                              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                              className={`shrink-0 rounded-full p-2 transition ${isFavorite ? "bg-rose-50 text-rose-500" : "bg-stone-50 text-stone-400 hover:bg-rose-50 hover:text-rose-500"}`}
                            >
                              <Heart size={18} className={isFavorite ? "fill-current" : ""} />
                            </button>
                          </div>
                          <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
                            <span className="inline-flex items-center gap-2 text-stone-500">
                              <Clock3 size={15} className="text-orange-500" /> {formatTime(recipe.time)}
                            </span>
                            <span className="rounded-full bg-green-50 px-3 py-1.5 font-bold text-green-700">
                              {recipe.difficulty || "Easy"}
                            </span>
                          </div>
                          {recipe._id && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4">
                              <button
                                onClick={() => handleLike(recipe._id)}
                                disabled={likingId === recipe._id}
                                className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-100 disabled:opacity-50"
                              >
                                <ThumbsUp size={14} />
                                {likingId === recipe._id ? "Liking..." : `${recipe.likes || 0} Likes`}
                              </button>
                              {recipe.author === "Community Member" && (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleEditRecipe(recipe)}
                                    aria-label="Edit recipe"
                                    className="rounded-full bg-stone-100 p-2 text-stone-600 hover:bg-orange-50 hover:text-orange-600"
                                  >
                                    <Pencil size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(recipe)}
                                    disabled={deletingId === recipe._id}
                                    aria-label="Delete recipe"
                                    className="rounded-full bg-rose-50 p-2 text-rose-500 hover:bg-rose-100 disabled:opacity-50"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-orange-200 bg-white px-5 py-16 text-center">
                  <ChefHat size={42} className="mx-auto mb-4 text-orange-300" />
                  <h3 className="text-xl font-black">No recipes found</h3>
                  <p className="mt-2 text-sm text-stone-500">Try another search or choose a different category.</p>
                  <button
                    onClick={() => { setSearch(""); setCategory("All Recipes"); }}
                    className="mt-5 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* About */}
          <section id="about" className="px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8 md:py-24">
            <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-orange-100 text-orange-600">
              <ChefHat size={32} />
            </span>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-600">A little about us</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">Cooking brings us together</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-stone-500 md:text-base">
              RecipeShare is a welcoming space for food lovers to discover new dishes,
              share treasured recipes and inspire one another, one meal at a time.
            </p>
            <button onClick={openAddForm} className={`${primaryButton} mt-7`}>
              Share your first recipe <ArrowRight size={17} />
            </button>
          </section>
        </>
      )}

      {/* Footer */}
      <footer className="bg-stone-950 px-4 py-9 text-center sm:px-6 lg:px-8 text-sm text-stone-400">
        <div className="mb-3 flex items-center justify-center gap-2 font-black text-white">
          <ChefHat size={20} className="text-orange-400" /> RecipeShare
        </div>
        © {new Date().getFullYear()} RecipeShare. Made with love for food lovers.
      </footer>

      {/* Add / edit recipe modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stone-950/60 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div className="my-auto w-full max-w-2xl rounded-[1.8rem] bg-white p-5 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-orange-600">
                  {editingRecipe ? "Update your dish" : "From your kitchen"}
                </p>
                <h2 className="mt-2 text-2xl font-black">
                  {editingRecipe ? "Edit recipe" : "Share your recipe"}
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  Add the details so others can recreate your dish.
                </p>
              </div>
              <button
                onClick={closeForm}
                aria-label="Close form"
                className="rounded-full bg-stone-100 p-2.5 text-stone-600 transition hover:bg-stone-200"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={editingRecipe ? handleUpdateRecipe : handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold">Recipe title *</label>
                <input name="title" value={form.title} onChange={handleChange} required maxLength={100}
                  placeholder="e.g. Homemade veggie pizza" className={inputClass} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
                    {categories.filter((item) => item !== "All Recipes").map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold">Preparation time (minutes) *</label>
                  <input name="time" type="number" min="1" max="1440" value={form.time}
                    onChange={handleChange} required placeholder="30" className={inputClass} />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">Difficulty *</label>
                <select name="difficulty" value={form.difficulty} onChange={handleChange} className={inputClass}>
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">Recipe image URL</label>
                <input name="image" type="url" value={form.image} onChange={handleChange}
                  placeholder="https://example.com/food.jpg" className={inputClass} />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">Ingredients *</label>
                <textarea name="ingredients" value={form.ingredients} onChange={handleChange}
                  required rows={3} placeholder="Flour, milk, sugar, eggs"
                  className={`${inputClass} resize-y`} />
                <p className="mt-1 text-xs text-stone-400">Separate ingredients with commas.</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">Cooking instructions *</label>
                <textarea name="instructions" value={form.instructions} onChange={handleChange}
                  required rows={4} placeholder="Write the cooking steps in order..."
                  className={`${inputClass} resize-y`} />
              </div>

              {error && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button type="button" onClick={closeForm}
                  className="flex-1 rounded-xl border border-stone-200 px-5 py-3 text-sm font-bold text-stone-600 transition hover:bg-stone-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving || updating} className={`${primaryButton} flex-1 rounded-xl`}>
                  {updating ? "Updating..." : saving ? "Publishing..." : editingRecipe ? "Save changes" : "Publish recipe"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
