import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from "../utils/config";
import { Page, PageHead, Body, Empty, MealCard } from "./ui/kit";

function Meals() {
  const { addToCart } = useCart();
  const { favorites, toggleFavorite } = useFavorites();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const school = user?.school;
        if (!school) {
          console.warn("No school found for user.");
          setMeals([]);
          return;
        }

        const res = await fetch(
          `${API_BASE}/api/meals?school=${school}`
        );

        if (!res.ok) throw new Error("Meal fetch failed");

        const data = await res.json();
        setMeals(data.meals || []);
      } catch (err) {
        console.error("Failed to fetch meals:", err);
        setMeals([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMeals();
  }, []);

  const filteredMeals = (meals || [])
    .filter((meal) => {
      const vendorName = meal.vendor?.name || "";
      return (
        meal.name.toLowerCase().includes(query.toLowerCase()) ||
        vendorName.toLowerCase().includes(query.toLowerCase())
      );
    })
    .sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      return 0;
    });

  return (
    <Page tint>
      <PageHead title="Today's meals" sub={user?.school ? `Cooking now at ${user.school}. Add what you want and pay ahead.` : "Add what you want and pay ahead."} />
      <Body>
        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <label className="flex-1">
            <span className="sr-only">Search meals or vendors</span>
            <input
              type="search"
              placeholder="Search meals or vendors"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="field"
            />
          </label>
          <label className="sm:w-64">
            <span className="sr-only">Sort meals</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="field">
              <option value="">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>

        {loading ? (
          <p className="text-lg text-ink-soft" role="status">Loading today's meals…</p>
        ) : filteredMeals.length === 0 ? (
          <Empty
            title={meals.length ? "Nothing matches that search." : "No meals listed yet."}
            body={meals.length ? "Try a meal or vendor name." : "Vendors at your school haven't added their menus. Check back at lunchtime."}
          />
        ) : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMeals.map((meal, i) => {
              const isFav = favorites.some((fav) => fav._id === meal._id);
              const vendorName = meal.vendor?.name || "Unknown vendor";
              return (
                <MealCard
                  key={meal._id || i}
                  meal={meal}
                  vendorName={vendorName}
                  onVendor={() => (!user ? navigate("/auth") : navigate(`/vendor/${encodeURIComponent(vendorName)}`))}
                  onAdd={() => (!user ? navigate("/auth") : addToCart(meal))}
                  fav={isFav}
                  onFav={() => toggleFavorite(meal)}
                />
              );
            })}
          </ul>
        )}
      </Body>
    </Page>
  );
}

export default Meals;
