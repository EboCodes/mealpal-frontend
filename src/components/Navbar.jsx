import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { cart } = useCart(); // ✅ Renamed from cartItems
  const { user, logout } = useAuth();

  const handleClose = () => setOpen(false);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Are you sure you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d7261e',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Yes, logout',
      cancelButtonText: 'Cancel',
    });

    if (result.isConfirmed) {
      logout();
      navigate("/auth");

      Swal.fire({
        icon: 'success',
        title: 'Logged out!',
        text: 'You have been successfully logged out.',
        timer: 1500,
        showConfirmButton: false,
      });
    }
  };

  const isVendor = user?.role === "vendor";

  const link = "font-semibold hover:text-pepper-dark py-2 md:py-0";

  return (
    <header className="bg-white border-b-3 border-ink sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center min-h-[44px]" onClick={handleClose}>
          <img src="/meal.png" alt="MealPal" width="419" height="168" className="h-10 w-auto" />
        </Link>

        <nav
          id="main-nav"
          aria-label="Main"
          className={`${
            open
              ? "flex flex-col gap-2 absolute top-full left-0 right-0 bg-white px-4 pb-6 pt-2 border-b-3 border-ink z-40"
              : "hidden"
          } md:flex md:flex-row md:items-center md:gap-7 md:static md:p-0 md:border-0`}
        >
          <Link to="/" className={link} onClick={handleClose}>Home</Link>

          {user?.isLoggedIn && !isVendor && (
            <>
              <Link to="/meals" className={link} onClick={handleClose}>Meals</Link>
              <Link to="/vendors" className={link} onClick={handleClose}>Vendors</Link>
              <Link to="/orders" className={link} onClick={handleClose}>Orders</Link>
              <Link to="/favorites" className={link} onClick={handleClose}>Favourites</Link>
              <Link to="/cart" className="btn-ink py-2 px-4" onClick={handleClose} aria-label={`Cart, ${cart.length} item${cart.length === 1 ? "" : "s"}`}>
                Cart <span className="bg-plantain text-ink px-2 min-w-[1.5rem] text-center">{cart.length}</span>
              </Link>
            </>
          )}

          {user?.isLoggedIn && isVendor && (
            <Link to="/dashboard" className={link} onClick={handleClose}>Dashboard</Link>
          )}

          {user?.isLoggedIn ? (
            <button
              onClick={() => {
                handleClose();
                handleLogout();
              }}
              className={`${link} text-left text-pepper`}
            >
              Log out
            </button>
          ) : (
            <Link to="/auth" className="btn-pepper py-2 px-5" onClick={handleClose}>Log in</Link>
          )}
        </nav>

        <button
          type="button"
          className="md:hidden w-11 h-11 flex flex-col justify-center items-center gap-1.5"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <span className={`block w-6 h-[3px] bg-ink transition-transform ${open ? "translate-y-[9px] rotate-45" : ""}`}></span>
          <span className={`block w-6 h-[3px] bg-ink transition-opacity ${open ? "opacity-0" : ""}`}></span>
          <span className={`block w-6 h-[3px] bg-ink transition-transform ${open ? "-translate-y-[9px] -rotate-45" : ""}`}></span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
