import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from "../utils/config";

function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [userType, setUserType] = useState("user");
  const [mode, setMode] = useState("signup");
  const [form, setForm] = useState({ name: "", email: "", password: "", school: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("vendor") === "true") {
      setUserType("vendor");
    }
  }, [location]);

  const isStudent = userType === "user";
  const isVendor = userType === "vendor";
  const isSignup = mode === "signup";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isSignup
      ? `${API_BASE}/api/auth/register`
      : `${API_BASE}/api/auth/login`;

    const payload = {
      ...form,
      role: isVendor ? "vendor" : "user",
    };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: data.message || "An error occurred",
        });
        return;
      }

      if (!isSignup && data.role !== payload.role) {
        Swal.fire({
          icon: "warning",
          title: "Wrong Login Method",
          text: `This account is registered as a ${data.role}. Please use the correct login tab.`,
        });
        return;
      }

      login({
        token: data.token,
        role: data.role,
        name: data.name || form.name,
        email: data.email || form.email,
        school: data.school || form.school,
      });

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: `Welcome, ${data.name || form.name}`,
        timer: 1500,
        showConfirmButton: false,
      });

      setTimeout(() => {
        if (data.role === "vendor") {
          navigate("/dashboard");
        } else {
          navigate("/meals");
        }
      }, 1600);
    } catch (err) {
      console.error("Error:", err);
      Swal.fire({
        icon: "error",
        title: "Something went wrong",
        text: "Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  const seg = (on) => `flex-1 min-h-[44px] font-bold border-2 border-ink ${on ? "bg-ink text-plantain" : "bg-white text-ink hover:bg-plantain-50"}`;

  return (
    <main className="min-h-[calc(100vh-68px)] grid lg:grid-cols-2">
      <section className="bg-plantain border-b-3 lg:border-b-0 lg:border-r-3 border-ink p-8 md:p-14 flex flex-col justify-end">
        <h1 className="font-wide font-black text-4xl md:text-6xl tracking-tight leading-[0.95] max-w-md">
          {isSignup ? (isVendor ? "Sell to your whole campus." : "Lunch without the queue.") : "Welcome back."}
        </h1>
        <p className="mt-4 text-lg md:text-xl max-w-md">
          {isVendor
            ? "Put your menu online, take paid orders and see what sells."
            : "Order from the vendors at your school and pay ahead."}
        </p>
      </section>

      <section className="bg-white p-6 md:p-14 flex items-center">
        <div className="w-full max-w-md mx-auto">
          <div className="flex mb-3" role="group" aria-label="Log in or sign up">
            <button type="button" onClick={() => setMode("login")} aria-pressed={!isSignup} className={seg(!isSignup)}>Log in</button>
            <button type="button" onClick={() => setMode("signup")} aria-pressed={isSignup} className={`${seg(isSignup)} -ml-[2px]`}>Sign up</button>
          </div>
          <div className="flex mb-8" role="group" aria-label="Account type">
            <button type="button" onClick={() => setUserType("user")} aria-pressed={isStudent} className={seg(isStudent)}>Student</button>
            <button type="button" onClick={() => setUserType("vendor")} aria-pressed={isVendor} className={`${seg(isVendor)} -ml-[2px]`}>Vendor</button>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="block">
                <span className="block font-bold mb-2">{isVendor ? "Business name" : "Full name"}</span>
                <input type="text" name="name" value={form.name} onChange={handleChange} autoComplete={isVendor ? "organization" : "name"} className="field" required />
              </label>
            )}

            <label className="block">
              <span className="block font-bold mb-2">Email</span>
              <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" className="field" required />
            </label>

            <label className="block">
              <span className="block font-bold mb-2">Password</span>
              <input type="password" name="password" value={form.password} onChange={handleChange} autoComplete={isSignup ? "new-password" : "current-password"} className="field" required />
            </label>

            {isSignup && (
              <label className="block">
                <span className="block font-bold mb-2">School</span>
                <select name="school" value={form.school} onChange={handleChange} className="field" required>
                  <option value="">Choose your school</option>
                  <option value="UNILAG">University of Lagos (UNILAG)</option>
                  <option value="UI">University of Ibadan (UI)</option>
                  <option value="OAU">Obafemi Awolowo University (OAU)</option>
                  <option value="COVENANT">Covenant University</option>
                  <option value="LASU">Lagos State University (LASU)</option>
                </select>
              </label>
            )}

            {isSignup && isVendor && (
              <p className="bg-plantain-50 border-2 border-ink p-4">
                Vendor accounts will carry a <strong>₦3,000 registration fee</strong> once payments launch. You can set up your menu now.
              </p>
            )}

            <button type="submit" className={`btn-pepper w-full text-lg ${loading ? "opacity-60 cursor-not-allowed" : ""}`} disabled={loading}>
              {loading ? "One moment…" : isSignup ? (isVendor ? "Create vendor account" : "Create account") : "Log in"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Auth;
