import { useFavorites } from "../context/FavoritesContext";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { Page, PageHead, Body, Empty, MealCard } from "../components/ui/kit";

function Favorites() {
  const { favorites, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  return (
    <Page tint>
      <PageHead title="Favourites" sub="Meals you've saved, ready to order again." />
      <Body>
        {favorites.length === 0 ? (
          <Empty
            title="Nothing saved yet."
            body="Tap the heart on any meal to keep it here."
            action={<Link to="/meals" className="btn-pepper">See today's meals</Link>}
          />
        ) : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((meal) => {
              // Saved meals may hold the vendor as an object or as a plain name
              const vendorName = meal.vendor?.name || (typeof meal.vendor === "string" ? meal.vendor : "");
              return (
                <MealCard
                  key={meal._id}
                  meal={meal}
                  vendorName={vendorName}
                  onVendor={vendorName ? () => navigate(`/vendor/${encodeURIComponent(vendorName)}`) : undefined}
                  onAdd={() => addToCart(meal)}
                  fav
                  onFav={toggleFavorite ? () => toggleFavorite(meal) : undefined}
                />
              );
            })}
          </ul>
        )}
      </Body>
    </Page>
  );
}

export default Favorites;
