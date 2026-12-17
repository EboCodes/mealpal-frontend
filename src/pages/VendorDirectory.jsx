import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../utils/config";
import { Page, PageHead, Body, Empty, Loading, MealImage } from "../components/ui/kit";

function VendorDirectory() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendors = async () => {
      const user = JSON.parse(localStorage.getItem("user"));
      const school = user?.school;

      if (!school) {
        console.warn("No school found for user");
        setLoading(false);
        return;
      }

      try {
        
        const res = await fetch(
          `${API_BASE}/api/vendor?school=${school}`
        );


        if (!res.ok) {
          const errorText = await res.text();
          console.error("Vendors fetch error:", errorText);
          throw new Error(`Failed to fetch vendors: ${res.status}`);
        }

        const data = await res.json();
        
        // Sort by average rating (highest first)
        const sorted = data.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        setVendors(sorted);
      } catch (err) {
        console.error("Error fetching vendors:", err);
        setVendors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, []);

  return (
    <Page tint>
      <PageHead title="Vendors" sub="Everyone cooking at your school, best rated first." />
      <Body>
        {loading ? (
          <Loading label="Loading vendors…" />
        ) : vendors.length === 0 ? (
          <Empty title="No vendors here yet." body="When food vendors at your school join MealPal, they'll appear here." />
        ) : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {vendors.map((vendor) => (
              <li key={vendor.name}>
                <Link to={`/vendor/${encodeURIComponent(vendor.name)}`} className="group block bg-white border-3 border-ink h-full">
                  <div className="aspect-[16/9] border-b-3 border-ink overflow-hidden">
                    <MealImage src={vendor.coverImage} name={vendor.name} />
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start gap-3">
                      <h2 className="text-xl font-bold group-hover:text-pepper-dark break-words min-w-0">{vendor.name}</h2>
                      <span className="shrink-0 border-2 border-ink px-2 py-0.5 font-bold text-sm">
                        {vendor.averageRating ? `${vendor.averageRating.toFixed(1)} / 5` : "New"}
                      </span>
                    </div>
                    <p className="mt-2 text-ink-soft line-clamp-2">{vendor.description || "No description yet."}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Body>
    </Page>
  );
}

export default VendorDirectory;
