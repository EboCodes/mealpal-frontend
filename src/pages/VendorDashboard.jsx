import { useState, useEffect } from "react";
import VendorOrders from "./VendorOrders";
import toast from "react-hot-toast";
import { authFetch } from "../utils/api";
import { API_BASE } from "../utils/config";
import { Link } from "react-router-dom";
import { Page, PageHead, Body, Empty, Loading, MealImage, naira } from "../components/ui/kit";

function VendorDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const vendorName = user?.name || "Unknown Vendor";
  
  // Extract user ID from JWT token
  const getUserIdFromToken = (token) => {
    try {
      if (!token) return null;
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      const decoded = JSON.parse(jsonPayload);
      return decoded.id;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  };

  const userId = getUserIdFromToken(user?.token);
  
  const [meals, setMeals] = useState([]);
  const [form, setForm] = useState({ name: "", price: "", imageFile: null, editingId: null });
  const [previewURL, setPreviewURL] = useState("");
  const [profile, setProfile] = useState({ description: "", coverImage: null });
  const [coverPreview, setCoverPreview] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSubmittingMeal, setIsSubmittingMeal] = useState(false);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fixed: Use the correct school parameter instead of email
        const school = user?.school;
        if (!school) {
          console.warn("No school found for user.");
          setMeals([]);
          setLoading(false);
          return;
        }

        const mealRes = await fetch(`${API_BASE}/api/meals?school=${school}&limit=100`);
        const mealsData = await mealRes.json();
        
        // Filter meals by vendor ID instead of vendor name
        setMeals((mealsData.meals || []).filter((m) => m.vendor === userId || m.vendor?._id === userId));

        const profileRes = await fetch(`${API_BASE}/api/vendor/${vendorName}`);
        const profileData = await profileRes.json();
        if (profileRes.ok && profileData) {
          setProfile({
            description: profileData.description || "",
            coverImage: profileData.coverImage || null,
          });
          setCoverPreview(profileData.coverImage);
        }
      } catch (err) {
        console.error("Error loading:", err);
        toast.error("Failed to load meals or profile");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [vendorName, user?.school]);

  const handleProfileChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "coverImage" && files.length > 0) {
      setProfile((prev) => ({ ...prev, coverImage: files[0] }));
      setCoverPreview(URL.createObjectURL(files[0]));
    } else {
      setProfile((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    const formData = new FormData();
    formData.append("email", user?.email);
    formData.append("description", profile.description);
    if (profile.coverImage instanceof File) {
      formData.append("coverImage", profile.coverImage);
    }

    try {
      const res = await authFetch(`${API_BASE}/api/vendor/profile`, {
        method: "PUT",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Profile updated!");
        setCoverPreview(data.coverImage);
      } else {
        toast.error(data.message || "Failed to update profile.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleMealChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imageFile" && files[0]) {
      setForm({ ...form, imageFile: files[0] });
      setPreviewURL(URL.createObjectURL(files[0]));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleAddOrEditMeal = async (e) => {
    e.preventDefault();
    
    // Better validation
    if (!form.name || !form.price) {
      toast.error("Please fill in meal name and price");
      return;
    }

    // Check if image is required for new meals
    if (!form.editingId && !form.imageFile) {
      toast.error("Please select an image for the meal");
      return;
    }

    setIsSubmittingMeal(true);
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("price", form.price);
    
    const vendorId = userId;
    
    if (!vendorId) {
      toast.error("Vendor ID not found. Please log in again.");
      setIsSubmittingMeal(false);
      return;
    }
    formData.append("vendorId", vendorId);
    
    // Removed school field as backend doesn't expect it
    // formData.append("school", user?.school || "");

    if (form.imageFile instanceof File) {
      formData.append("img", form.imageFile); 
    }

    // For PUT requests, add vendor field (required by your backend)
    if (form.editingId) {
      formData.append("vendor", userId);
    }

    // Debug logging

    try {
      const endpoint = form.editingId
        ? `${API_BASE}/api/meals/${form.editingId}`
        : `${API_BASE}/api/meals`;
      const method = form.editingId ? "PUT" : "POST";

      const res = await authFetch(endpoint, {
        method,
        body: formData,
      });


      if (!res.ok) {
        const errorText = await res.text();
        console.error("Server error response:", errorText);
        toast.error(`Upload failed: ${res.status} - ${errorText}`);
        return;
      }

      const data = await res.json();

      if (res.ok) {
        setMeals((prev) =>
          form.editingId
            ? prev.map((m) => (m._id === form.editingId ? data : m))
            : [...prev, data]
        );
        setForm({ name: "", price: "", imageFile: null, editingId: null });
        setPreviewURL("");
        toast.success(form.editingId ? "Meal updated!" : "Meal added!");
      }
    } catch (err) {
      console.error("Upload error:", err);
      toast.error(`Network error: ${err.message}`);
    } finally {
      setIsSubmittingMeal(false);
    }
  };

  const handleEditMeal = (meal) => {
    setForm({
      name: meal.name,
      price: meal.price,
      imageFile: null,
      editingId: meal._id,
    });
    setPreviewURL(meal.img || meal.imageURL);
  };

  const handleDeleteMeal = async (id) => {
    if (!window.confirm("Are you sure you want to delete this meal?")) return;

    try {      
      const res = await authFetch(`${API_BASE}/api/meals/${id}`, {
        method: "DELETE",
      });
      
      if (res.ok) {
        setMeals((prev) => prev.filter((m) => m._id !== id));
        toast.success("Meal deleted.");
      } else {
        const errorText = await res.text();
        console.error("Delete error response:", errorText);
        toast.error("Delete failed.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong.");
    }
  };

  if (loading) {
    return <Page><Body><Loading label="Loading your dashboard…" /></Body></Page>;
  }

  return (
    <Page tint>
      <PageHead title={vendorName} sub="Your menu, your profile and today's orders.">
        <Link to={`/vendor/${encodeURIComponent(vendorName)}`} className="btn-plain">See my public page</Link>
      </PageHead>
      <Body>
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Add or edit a meal */}
          <form onSubmit={handleAddOrEditMeal} className="lg:col-span-5 bg-white border-3 border-ink p-6 space-y-4 lg:sticky lg:top-24">
            <h2 className="font-wide font-black text-2xl tracking-tight">{form.editingId ? "Edit meal" : "Add a meal"}</h2>
            <label className="block">
              <span className="block font-bold mb-2">Meal name</span>
              <input type="text" name="name" value={form.name} onChange={handleMealChange} placeholder="Jollof rice and chicken" className="field" required />
            </label>
            <label className="block">
              <span className="block font-bold mb-2">Price (₦)</span>
              <input type="number" name="price" min="0" inputMode="numeric" value={form.price} onChange={handleMealChange} placeholder="1500" className="field" required />
            </label>
            <label className="block">
              <span className="block font-bold mb-2">Photo {form.editingId && <span className="font-normal text-ink-soft">(leave empty to keep the current one)</span>}</span>
              <input type="file" name="imageFile" accept="image/*" onChange={handleMealChange} className="field py-2" required={!form.editingId} />
            </label>
            {previewURL && <img src={previewURL} alt="Selected meal photo" className="w-full aspect-[4/3] object-cover border-2 border-ink" />}
            <div className="flex gap-3">
              <button type="submit" disabled={isSubmittingMeal} className="btn-pepper flex-1 disabled:opacity-50">
                {isSubmittingMeal ? "Saving…" : form.editingId ? "Save changes" : "Add to menu"}
              </button>
              {form.editingId && (
                <button type="button" className="btn-plain" onClick={() => { setForm({ name: "", price: "", imageFile: null, editingId: null }); setPreviewURL(""); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Current menu */}
          <section className="lg:col-span-7" aria-labelledby="menu-title">
            <h2 id="menu-title" className="font-wide font-black text-2xl tracking-tight mb-4">Your menu</h2>
            {meals.length === 0 ? (
              <Empty title="No meals yet." body="Add your first meal and students at your school will see it straight away." />
            ) : (
              <ul className="space-y-3">
                {meals.map((meal) => (
                  <li key={meal._id} className="bg-white border-3 border-ink flex">
                    <div className="w-24 sm:w-28 shrink-0 border-r-3 border-ink">
                      <MealImage src={meal.img || meal.imageURL} name={meal.name} compact />
                    </div>
                    <div className="p-4 flex-1 min-w-0 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-bold text-lg leading-tight break-words">{meal.name}</h3>
                        <p className="font-wide font-black">{naira(meal.price)}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleEditMeal(meal)} className="btn-plain py-2 px-4">Edit</button>
                        <button type="button" onClick={() => handleDeleteMeal(meal._id)} className="btn py-2 px-4 bg-white text-pepper-dark hover:bg-plantain-50">Delete</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Public profile */}
            <div className="mt-10 bg-white border-3 border-ink p-6 space-y-4">
              <h2 className="font-wide font-black text-2xl tracking-tight">Your public profile</h2>
              <label className="block">
                <span className="block font-bold mb-2">About your kitchen</span>
                <textarea name="description" value={profile.description} onChange={handleProfileChange} rows={3} placeholder="What you cook, where to find you, opening hours" className="field" />
              </label>
              <label className="block">
                <span className="block font-bold mb-2">Cover photo</span>
                <input type="file" name="coverImage" onChange={handleProfileChange} accept="image/*" className="field py-2" />
              </label>
              {coverPreview && <img src={coverPreview} alt="Cover photo preview" className="w-full aspect-[16/7] object-cover border-2 border-ink" />}
              <button onClick={handleSaveProfile} disabled={isSavingProfile} className="btn-ink disabled:opacity-50">
                {isSavingProfile ? "Saving…" : "Save profile"}
              </button>
            </div>
          </section>
        </div>

        <section className="mt-14" aria-labelledby="orders-title">
          <h2 id="orders-title" className="font-wide font-black text-3xl tracking-tight mb-6">Orders</h2>
          <VendorOrders vendorName={vendorName} embedded />
        </section>
      </Body>
    </Page>
  );
}

export default VendorDashboard;
