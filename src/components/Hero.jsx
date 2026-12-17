import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Hero() {
  const { user } = useAuth();
  const loggedIn = !!user?.isLoggedIn;
  const isVendor = user?.role === "vendor";

  const primary = !loggedIn
    ? { to: "/auth", label: "Find food at my school" }
    : isVendor
      ? { to: "/dashboard", label: "Open my dashboard" }
      : { to: "/meals", label: "See today's meals" };

  return (
    <section className="bg-plantain">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7">
          <h1 className="font-wide font-black text-[clamp(40px,5.4vw,84px)] leading-[0.92] tracking-tight text-ink mb-6">
            Skip the canteen queue.
          </h1>
          <p className="text-xl md:text-2xl max-w-xl mb-8 text-ink">
            Order from the food vendors on your campus, pay ahead, and pick up or get it brought to you.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to={primary.to} className="btn-pepper text-lg">{primary.label}</Link>
            {!loggedIn && (
              <a href="#vendors" className="inline-flex items-center min-h-[44px] font-semibold underline underline-offset-4 hover:text-pepper-dark">
                I sell food on campus
              </a>
            )}
          </div>
        </div>

        {/* A real piece of the product: what an order looks like */}
        <div className="lg:col-span-5" aria-hidden="true">
          <div className="bg-white border-3 border-ink max-w-sm lg:ml-auto rotate-[1.5deg]">
            <div className="flex justify-between items-center px-5 py-3 bg-ink text-plantain font-bold">
              <span>Your order</span>
              <span>Paid</span>
            </div>
            <div className="px-5 py-4 border-b-2 border-dashed border-ink">
              <div className="flex justify-between font-bold text-lg"><span>Jollof rice and chicken</span><span>₦1,500</span></div>
              <div className="flex justify-between text-ink-soft"><span>Extra plantain</span><span>₦300</span></div>
              <p className="mt-2 text-sm text-ink-soft">From a vendor at your school</p>
            </div>
            <div className="px-5 py-4 flex justify-between items-end">
              <div>
                <p className="text-sm text-ink-soft">Status</p>
                <p className="font-wide font-black text-2xl">Being prepared</p>
              </div>
              <p className="font-bold text-lg">₦1,800</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
