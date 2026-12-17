import { useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";
import { authFetch } from "../utils/api";
import { API_BASE } from "../utils/config";
import { Page, Body, Empty, Loading, MealImage, MealCard } from "../components/ui/kit";

function VendorProfile() {
  const { name } = useParams();
  const { addToCart } = useCart();
  const [meals, setMeals] = useState([]);
  const [vendorInfo, setVendorInfo] = useState(null);
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const vendorName = decodeURIComponent(name);

  const fetchVendorData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user's school for filtering meals
      const user = JSON.parse(localStorage.getItem("user"));
      const school = user?.school;

      // Fetch meals filtered by school (more efficient)
      const mealRes = await fetch(`${API_BASE}/api/meals?limit=100${school ? `&school=${school}` : ''}`);
      
      if (!mealRes.ok) {
        throw new Error(`Failed to fetch meals: ${mealRes.status}`);
      }
      
      const mealData = (await mealRes.json()).meals || [];
      
      // Debug: log what we got
      
      // Filter meals by vendor name - handle both string and object cases
      const filteredMeals = mealData.filter(meal => {
        // Handle case where meal.vendor is a populated object
        if (meal.vendor && typeof meal.vendor === 'object') {
          return meal.vendor.name?.toLowerCase() === vendorName.toLowerCase();
        }
        // Handle case where meal.vendor is still a string (shouldn't happen with your backend, but just in case)
        if (typeof meal.vendor === 'string') {
          return meal.vendor.toLowerCase() === vendorName.toLowerCase();
        }
        return false;
      });

      setMeals(filteredMeals);

      // Fetch vendor profile
      const profileRes = await fetch(`${API_BASE}/api/vendor/${encodeURIComponent(vendorName)}`);
      
      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setVendorInfo(profileData);
      } else {
        console.warn("Vendor profile not found, using default info");
        // Set default vendor info if profile not found
        setVendorInfo({
          name: vendorName,
          description: `Delicious meals by ${vendorName}. Enjoy tasty student-friendly dishes!`,
          coverImage: null,
          averageRating: 0
        });
      }
    } catch (err) {
      console.error("Error loading vendor profile or meals:", err);
      setError(err.message);
      // Set fallback data
      setVendorInfo({
        name: vendorName,
        description: `Delicious meals by ${vendorName}. Enjoy tasty student-friendly dishes!`,
        coverImage: null,
        averageRating: 0
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorData();
  }, [vendorName]);

  const handleRate = async (star) => {
    setRating(star);
    setSubmitted(true);
    try {
      const res = await authFetch(`${API_BASE}/api/vendor/${encodeURIComponent(vendorName)}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: star }),
      });

      if (!res.ok) throw new Error("Failed to submit rating");

      // ✅ Refresh vendor info with updated average rating
      await fetchVendorData();

    } catch (err) {
      console.error("Rating error:", err);
      setSubmitted(false); // Reset if failed
    }
  };

  const displayName = vendorInfo?.name || vendorName;

  if (loading) {
    return <Page><Body><Loading label="Loading vendor…" /></Body></Page>;
  }

  if (error && !vendorInfo) {
    return (
      <Page>
        <Body>
          <Empty
            title="We couldn't load this vendor."
            body="Check your connection and try again."
            action={<button onClick={fetchVendorData} className="btn-pepper">Try again</button>}
          />
        </Body>
      </Page>
    );
  }

  return (
    <Page tint>
      <header className="bg-white border-b-3 border-ink">
        <div className="max-w-6xl mx-auto grid md:grid-cols-12">
          <div className="md:col-span-5 aspect-[16/10] md:aspect-auto md:min-h-[320px] border-b-3 md:border-b-0 md:border-r-3 border-ink">
            <MealImage src={vendorInfo?.coverImage} name={displayName} />
          </div>
          <div className="md:col-span-7 p-6 md:p-10 flex flex-col justify-center gap-4">
            <h1 className="font-wide font-black text-4xl md:text-5xl tracking-tight leading-[0.95] break-words">{displayName}</h1>
            <p className="text-lg max-w-xl">{vendorInfo?.description || "This vendor hasn't added a description yet."}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <p className="font-bold">
                {typeof vendorInfo?.averageRating === "number" && vendorInfo.averageRating > 0
                  ? `Rated ${vendorInfo.averageRating.toFixed(1)} / 5`
                  : "No ratings yet"}
              </p>
              <div className="flex items-center gap-1" role="group" aria-label="Rate this vendor">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRate(star)}
                    aria-label={`Rate ${star} out of 5`}
                    aria-pressed={rating >= star}
                    className={`w-11 h-11 text-3xl leading-none ${rating >= star ? "text-pepper" : "text-ink/25"} hover:text-pepper transition-colors`}
                  >
                    ★
                  </button>
                ))}
              </div>
              {submitted && <p className="font-semibold" role="status">Thanks for rating.</p>}
            </div>
          </div>
        </div>
      </header>

      <Body>
        <h2 className="font-wide font-black text-3xl md:text-4xl tracking-tight mb-8">On the menu</h2>
        {meals.length > 0 ? (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {meals.map((meal) => (
              <MealCard key={meal._id} meal={meal} onAdd={() => addToCart(meal)} />
            ))}
          </ul>
        ) : (
          <Empty title="No meals listed yet." body="This vendor hasn't added their menu." />
        )}
      </Body>
    </Page>
  );
}

export default VendorProfile;
