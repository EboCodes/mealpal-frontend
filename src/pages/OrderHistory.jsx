import { useEffect, useState } from "react";
import { authFetch } from "../utils/api";
import { API_BASE } from "../utils/config";
import { Link } from "react-router-dom";
import { Page, PageHead, Body, Empty, Loading, StatusBadge, naira } from "../components/ui/kit";

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true); // Added loading state
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await authFetch(`${API_BASE}/api/orders/${user?.email}`);
        const data = await res.json();
        if (res.ok) setOrders(data);
        else console.error("Failed to fetch orders");
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false); // Hide loading after fetch
      }
    };

    fetchOrders();
  }, [user?.email]);

  const sorted = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <Page tint>
      <PageHead title="Your orders" sub="Newest first. Status updates as the vendor works on it." />
      <Body narrow>
        {loading ? (
          <Loading label="Loading your orders…" />
        ) : sorted.length === 0 ? (
          <Empty title="No orders yet." body="Once you place an order it shows up here." action={<Link to="/meals" className="btn-pepper">See today's meals</Link>} />
        ) : (
          <ol className="space-y-5">
            {sorted.map((order, i) => {
              const itemsTotal = order.items.reduce((sum, it) => sum + it.price * (it.quantity || 1), 0);
              // Delivery fee is whatever was charged on top of the meals
              const deliveryFee = order.delivery ? Math.max(0, (order.total || itemsTotal) - itemsTotal) : 0;
              return (
                <li key={order._id || i} className="bg-white border-3 border-ink">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b-3 border-ink">
                    <p className="font-semibold">
                      {new Date(order.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <StatusBadge status={order.status || "Pending"} />
                  </div>
                  <ul className="px-5 py-4 space-y-2">
                    {order.items.map((item, j) => (
                      <li key={j} className="flex justify-between gap-4">
                        <span className="min-w-0">
                          <span className="font-semibold">{item.quantity || 1} × {item.name}</span>
                          <span className="block text-ink-soft text-sm">{item.vendor}</span>
                        </span>
                        <span className="whitespace-nowrap">{naira(item.price * (item.quantity || 1))}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="px-5 py-4 bg-plantain-50 border-t-2 border-dashed border-ink space-y-1">
                    {order.delivery ? (
                      <>
                        <p><span className="font-semibold">Delivery to:</span> {order.deliveryAddress || "Address not given"}</p>
                        <p><span className="font-semibold">Phone:</span> {order.phoneNumber || "Not given"}</p>
                        {deliveryFee > 0 && <p><span className="font-semibold">Delivery fee:</span> {naira(deliveryFee)}</p>}
                      </>
                    ) : (
                      <p><span className="font-semibold">Pickup</span> from the vendor</p>
                    )}
                    <p className="font-bold text-lg pt-1">Total {naira(order.total || itemsTotal + deliveryFee)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Body>
    </Page>
  );
}

export default OrderHistory;
