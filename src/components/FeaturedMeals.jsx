import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

function FeaturedMeals() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();
  const navigate = useNavigate();
  
  // 🔧 FIX: Add null check for localStorage
  const user = (() => {
    try {
      const userData = localStorage.getItem("user");
      return userData ? JSON.parse(userData) : null;
    } catch (e) {
      console.error("Error parsing user data:", e);
      return null;
    }
  })();
  
  const school = user?.school;

  useEffect(() => {
    const fetchFeaturedMeals = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!school) {
          setError("Please log in to view featured meals.");
          setMeals([]);
          return;
        }

        const res = await fetch(
          `https://mealpal-backend-emoq.onrender.com/api/meals/featured?school=${encodeURIComponent(school)}`
        );
        
        if (!res.ok) {
          throw new Error(`Failed to fetch featured meals: ${res.status}`);
        }
        
        const data = await res.json();
        console.log("Featured meals data:", data); // Debug log
        
        // 🔧 FIX: Add validation for response structure
        if (data && Array.isArray(data.meals)) {
          setMeals(data.meals);
        } else {
          console.warn("Invalid response structure:", data);
          setMeals([]);
        }
      } catch (err) {
        console.error("Error fetching featured meals:", err);
        setError(err.message);
        setMeals([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedMeals();
  }, [school]);

  const handleAddToCart = (meal) => {
    // 🔧 FIX: Add validation for meal object
    if (!meal || !meal._id) {
      console.error("Invalid meal object:", meal);
      return;
    }
    
    if (!user) {
      navigate("/auth");
      return;
    }
    addToCart(meal);
  };

  const handleVendorClick = (vendorName) => {
    if (!vendorName) {
      console.error("No vendor name provided");
      return;
    }
    
    if (!user) {
      navigate("/auth");
      return;
    }
    navigate(`/vendor/${encodeURIComponent(vendorName)}`);
  };

  const Shell = ({ children }) => (
    <section className="bg-plantain-50" id="meals">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 md:py-28">
        <h2 className="font-wide font-black text-4xl md:text-6xl tracking-tight mb-10">
          {school ? `Popular at ${school}` : "Popular on campus"}
        </h2>
        {children}
      </div>
    </section>
  );

  if (loading) {
    return (
      <Shell>
        <p className="text-lg text-ink-soft" role="status">Loading today's meals…</p>
      </Shell>
    );
  }

  if (error) {
    return (
      <Shell>
        {!user ? (
          <div className="border-3 border-ink bg-white p-8 md:p-10 max-w-2xl">
            <p className="text-2xl font-bold mb-2">Pick your school to see what's cooking.</p>
            <p className="text-lg text-ink-soft mb-6">Menus and prices are different on every campus, so log in or sign up first.</p>
            <Link to="/auth" className="btn-pepper">Log in or sign up</Link>
          </div>
        ) : (
          <p className="text-lg text-pepper-dark font-semibold" role="alert">
            We couldn't load meals right now. Refresh the page to try again.
          </p>
        )}
      </Shell>
    );
  }

  return (
    <Shell>
      {meals.length === 0 ? (
        <div>
          <p className="text-lg text-ink-soft mb-6">No featured meals yet at your school.</p>
          <Link to="/meals" className="btn-pepper">Browse all meals</Link>
        </div>
      ) : (
        <>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {meals.map((meal) => {
              if (!meal || !meal._id) {
                console.warn("Invalid meal object:", meal);
                return null;
              }

              return (
                <li key={meal._id} className="bg-white border-3 border-ink flex flex-col">
                  <div className="aspect-[4/3] bg-plantain-100 overflow-hidden border-b-3 border-ink">
                    {meal.img ? (
                      <img src={meal.img} alt={meal.name || "Meal"} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-wide font-black text-3xl text-ink/30 p-4 text-center">
                        {meal.name || "Meal"}
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col gap-3 flex-1">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="text-xl font-bold leading-tight">{meal.name || "Unknown meal"}</h3>
                      <span className="font-wide font-black text-xl whitespace-nowrap">₦{Number(meal.price || 0).toLocaleString("en-NG")}</span>
                    </div>
                    <button
                      onClick={() => handleVendorClick(meal.vendor?.name)}
                      className="self-start text-left font-semibold underline underline-offset-4 hover:text-pepper-dark disabled:no-underline disabled:text-ink-soft"
                      disabled={!meal.vendor?.name}
                    >
                      {meal.vendor?.name || "Unknown vendor"}
                    </button>
                    <p className="text-sm text-ink-soft">
                      {(meal.purchaseCount || 0) > 0 ? `Ordered ${meal.purchaseCount} times` : "New on the menu"}
                    </p>
                    <button onClick={() => handleAddToCart(meal)} className="btn-pepper mt-auto w-full">
                      Add to cart
                    </button>
                  </div>
                </li>
              );
            }).filter(Boolean)}
          </ul>
          <Link to="/meals" className="btn-plain">Browse all meals</Link>
        </>
      )}
    </Shell>
  );
}

export default FeaturedMeals;
