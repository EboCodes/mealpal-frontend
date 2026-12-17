import { useState } from 'react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import { authFetch } from '../utils/api';
import { API_BASE } from "../utils/config";
import { Link } from "react-router-dom";
import { Page, PageHead, Body, Empty, MealImage, naira } from "../components/ui/kit";

function Cart() {
  const [useDelivery, setUseDelivery] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔧 FIX: Use correct cart property name from context
  const { cart, removeFromCart, clearCart, updateQuantity, totalPrice, totalItems } = useCart();
  const user = JSON.parse(localStorage.getItem("user"));

  const deliveryFee = useDelivery ? 600 : 0;
  const total = totalPrice + deliveryFee;

  const handleConfirm = async () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }

    if (useDelivery && (!deliveryAddress || !phoneNumber)) {
      toast.error("Please enter delivery address and phone number.");
      return;
    }

    if (!phoneNumber) {
      toast.error("Please enter your phone number.");
      return;
    }

    setLoading(true);

    try {
      // 🔧 FIX: Transform cart items with proper structure
      const transformedItems = cart.map(item => ({
        _id: item._id,              // 🔧 Important: Use _id for meal identification
        mealId: item._id,           // 🔧 Also include mealId for backward compatibility
        name: item.name,
        vendor: item.vendor?.name || item.vendor, // Handle both object and string
        price: item.price,
        quantity: item.quantity || 1,
        img: item.img
      }));

      const orderData = {
        items: transformedItems,
        userEmail: user?.email,
        total,
        delivery: useDelivery,
        deliveryAddress: useDelivery ? deliveryAddress : "",
        phoneNumber: phoneNumber,
      };


      const res = await authFetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        const result = await res.json();
        
        toast.success("Order placed. Track it under Orders.");
        clearCart();
        setUseDelivery(false);
        setDeliveryAddress("");
        setPhoneNumber("");
      } else {
        const errorData = await res.json();
        console.error("Order failed:", errorData);
        toast.error(errorData.message || "Failed to confirm order");
      }
    } catch (err) {
      console.error("Order error:", err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (item, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(item._id);
      toast.success("Removed from cart");
    } else {
      updateQuantity(item._id, newQuantity);
    }
  };

  if (!user) {
    return (
      <Page>
        <PageHead title="Your cart" />
        <Body>
          <Empty title="Log in to see your cart." action={<Link to="/auth" className="btn-pepper">Log in</Link>} />
        </Body>
      </Page>
    );
  }

  const ready = phoneNumber && (!useDelivery || deliveryAddress);

  return (
    <Page tint>
      <PageHead title="Your cart" sub={cart.length ? `${totalItems} item${totalItems === 1 ? "" : "s"}, paid for before you collect.` : null} />
      <Body>
        {cart.length === 0 ? (
          <Empty
            title="Your cart is empty."
            body="Pick something from today's meals and it lands here."
            action={<Link to="/meals" className="btn-pepper">See today's meals</Link>}
          />
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <ul className="lg:col-span-7 space-y-4">
              {cart.map((item) => (
                <li key={item._id} className="bg-white border-3 border-ink flex">
                  <div className="w-24 sm:w-32 shrink-0 border-r-3 border-ink">
                    <MealImage src={item.img} name={item.name} compact />
                  </div>
                  <div className="p-4 flex-1 min-w-0 flex flex-col gap-3">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-bold text-lg leading-tight break-words">{item.name}</h3>
                        <p className="text-ink-soft">{item.vendor?.name || item.vendor}</p>
                      </div>
                      <p className="font-wide font-black whitespace-nowrap">{naira(item.price * item.quantity)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="inline-flex items-center border-2 border-ink" role="group" aria-label={`Quantity of ${item.name}`}>
                        <button type="button" onClick={() => handleQuantityChange(item, item.quantity - 1)} className="w-11 h-11 font-bold text-xl hover:bg-plantain-50" aria-label="One less">−</button>
                        <span className="w-10 text-center font-bold" aria-live="polite">{item.quantity}</span>
                        <button type="button" onClick={() => handleQuantityChange(item, item.quantity + 1)} className="w-11 h-11 font-bold text-xl hover:bg-plantain-50" aria-label="One more">+</button>
                      </div>
                      <button
                        type="button"
                        onClick={() => { removeFromCart(item._id); toast.success("Removed from cart"); }}
                        className="min-h-[44px] font-semibold underline underline-offset-4 hover:text-pepper-dark"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="lg:col-span-5 bg-white border-3 border-ink p-6 space-y-5 lg:sticky lg:top-24">
              <label className="block">
                <span className="block font-bold mb-2">Phone number</span>
                <input type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="field" placeholder="So the vendor can reach you" autoComplete="tel" required />
              </label>

              <label className="flex items-center justify-between gap-4 border-2 border-ink p-4 cursor-pointer">
                <span>
                  <span className="block font-bold">Deliver it to me</span>
                  <span className="text-ink-soft">Adds {naira(600)}</span>
                </span>
                <input id="delivery" type="checkbox" checked={useDelivery} onChange={() => setUseDelivery(!useDelivery)} className="w-6 h-6 accent-pepper" />
              </label>

              {useDelivery && (
                <label className="block">
                  <span className="block font-bold mb-2">Delivery address</span>
                  <textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="field" placeholder="Hall, block and room number" rows="3" required />
                </label>
              )}

              <dl className="border-t-3 border-ink pt-4 space-y-2">
                <div className="flex justify-between"><dt>Meals ({totalItems})</dt><dd>{naira(totalPrice)}</dd></div>
                {useDelivery && <div className="flex justify-between"><dt>Delivery</dt><dd>{naira(deliveryFee)}</dd></div>}
                <div className="flex justify-between text-xl font-bold pt-2"><dt>Total</dt><dd className="font-wide font-black">{naira(total)}</dd></div>
              </dl>

              <button onClick={handleConfirm} disabled={loading || !ready} className="btn-pepper w-full text-lg disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? "Placing order…" : `Place order · ${naira(total)}`}
              </button>
              {!ready && <p className="text-sm text-ink-soft">Add your phone number{useDelivery ? " and address" : ""} to place the order.</p>}
            </div>
          </div>
        )}
      </Body>
    </Page>
  );
}

export default Cart;
