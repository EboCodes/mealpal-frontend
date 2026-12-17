import React from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useAuth } from "../context/AuthContext";

function VendorCTA() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleVendorRegister = () => {
    // Logged out: go straight to vendor sign-up.
    if (!user?.isLoggedIn) {
      navigate("/auth?vendor=true");
      return;
    }
    // Already a vendor: nothing to switch.
    if (user.role === "vendor") {
      navigate("/dashboard");
      return;
    }
    // Logged in as a student: confirm before logging out.
    Swal.fire({
      title: "Switch to a vendor account?",
      text: "You're logged in as a student. We'll log you out so you can register as a vendor.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, continue",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d7261e",
      cancelButtonColor: "#4b4b4b",
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        navigate("/auth?vendor=true");
      }
    });
  };

  return (
    <section id="vendors" className="bg-ink text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-20 md:py-28 grid md:grid-cols-12 gap-8 items-end">
        <div className="md:col-span-8">
          <h2 className="font-wide font-black text-4xl md:text-6xl tracking-tight text-plantain mb-5">
            Cook on campus? Sell here.
          </h2>
          <p className="text-xl max-w-2xl text-gray-200">
            Put your menu in front of every student at your school. Upload meals, take paid orders and see what sells, from one dashboard.
          </p>
        </div>
        <div className="md:col-span-4 md:text-right">
          <button onClick={handleVendorRegister} className="btn bg-plantain text-ink border-plantain hover:bg-plantain-100 text-lg">
            {user?.role === "vendor" ? "Go to my dashboard" : "Register as a vendor"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default VendorCTA;
