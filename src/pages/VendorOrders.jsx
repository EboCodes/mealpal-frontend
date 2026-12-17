import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authFetch } from "../utils/api";
import { API_BASE } from "../utils/config";
import { Page, PageHead, Body, Empty, Loading, StatusBadge, naira } from "../components/ui/kit";

function VendorOrders({ vendorName: vendorNameProp, embedded = false }) {
  const vendorName = vendorNameProp || (() => {
    try { return JSON.parse(localStorage.getItem("user"))?.name; } catch { return undefined; }
  })();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revenue, setRevenue] = useState(0);
  const statuses = ["Pending", "Preparing", "Delivered"];

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`${API_BASE}/api/orders/vendor/${vendorName}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to fetch vendor orders");
      }

      setOrders(data);

      // Calculate revenue for this vendor
      const total = data.reduce((sum, order) => {
        const vendorItems = order.items.filter((item) => item.vendor === vendorName);
        const vendorTotal = vendorItems.reduce(
          (itemSum, item) => itemSum + item.price * (item.quantity || 1),
          0
        );
        return sum + vendorTotal;
      }, 0);

      setRevenue(total);
    } catch (err) {
      toast.error(err.message || "Failed to fetch vendor orders");
      console.error("Error fetching vendor orders:", err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vendorName) {
      fetchOrders();
    }
  }, [vendorName]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await authFetch(`${API_BASE}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Status update failed");

      toast.success("Order status updated");
      fetchOrders();
    } catch (err) {
      console.error("Status update error:", err);
      toast.error("Failed to update status");
    }
  };

  const sorted = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const open = sorted.filter((o) => (o.status || "Pending") !== "Delivered").length;

  const content = loading ? (
    <Loading label="Loading orders…" />
  ) : sorted.length === 0 ? (
    <Empty title="No orders yet." body="New orders from students appear here as soon as they're paid." />
  ) : (
    <>
      <dl className="grid grid-cols-2 gap-px bg-ink border-3 border-ink mb-8 max-w-xl">
        <div className="bg-white p-5"><dt className="text-ink-soft">Open orders</dt><dd className="font-wide font-black text-3xl">{open}</dd></div>
        <div className="bg-white p-5"><dt className="text-ink-soft">Revenue</dt><dd className="font-wide font-black text-3xl">{naira(revenue)}</dd></div>
      </dl>
      <ol className="space-y-5">
        {sorted.map((order) => (
          <li key={order._id} className="bg-white border-3 border-ink">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b-3 border-ink">
              <p className="font-semibold">
                {new Date(order.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </p>
              <StatusBadge status={order.status || "Pending"} />
            </div>
            <ul className="px-5 py-4 space-y-1">
              {order.items
                .filter((item) => item.vendor === vendorName)
                .map((item, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span className="font-semibold">{item.quantity || 1} × {item.name}</span>
                    <span className="whitespace-nowrap">{naira(item.price * (item.quantity || 1))}</span>
                  </li>
                ))}
            </ul>
            <div className="px-5 py-4 bg-plantain-50 border-t-2 border-dashed border-ink flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                {order.delivery ? (
                  <>
                    <p><span className="font-semibold">Deliver to:</span> {order.deliveryAddress || "Address not given"}</p>
                    <p><span className="font-semibold">Phone:</span> {order.phoneNumber ? <a href={`tel:${order.phoneNumber}`} className="underline underline-offset-4">{order.phoneNumber}</a> : "Not given"}</p>
                  </>
                ) : (
                  <p><span className="font-semibold">Pickup</span>{order.phoneNumber ? <> · <a href={`tel:${order.phoneNumber}`} className="underline underline-offset-4">{order.phoneNumber}</a></> : null}</p>
                )}
              </div>
              <label className="flex items-center gap-3">
                <span className="font-semibold">Status</span>
                <select
                  className="field w-auto py-2"
                  value={order.status}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ol>
    </>
  );

  if (embedded) return content;

  return (
    <Page tint>
      <PageHead title="Orders" sub={vendorName ? `Everything ordered from ${vendorName}, newest first.` : null} />
      <Body narrow>{content}</Body>
    </Page>
  );
}

export default VendorOrders;
