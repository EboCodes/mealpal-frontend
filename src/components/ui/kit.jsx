// Shared building blocks for MealPal's signed-in pages.
// Visual only: no data fetching or state lives here.

export const naira = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;

export function PageHead({ title, sub, children }) {
  return (
    <header className="bg-plantain border-b-3 border-ink">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 md:py-14 flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <h1 className="font-wide font-black text-4xl md:text-6xl tracking-tight leading-[0.95] text-ink">{title}</h1>
          {sub && <p className="mt-3 text-lg md:text-xl max-w-2xl">{sub}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

export function Page({ children, tint = false }) {
  return (
    <main className={`${tint ? "bg-plantain-50" : "bg-white"} min-h-[calc(100vh-68px)] pb-24`}>
      {children}
    </main>
  );
}

export function Body({ children, narrow = false }) {
  return <div className={`${narrow ? "max-w-3xl" : "max-w-6xl"} mx-auto px-4 md:px-8 pt-10`}>{children}</div>;
}

export function Empty({ title, body, action }) {
  return (
    <div className="border-3 border-ink bg-white p-8 md:p-10 max-w-xl">
      <p className="text-2xl font-bold mb-2">{title}</p>
      {body && <p className="text-lg text-ink-soft mb-6">{body}</p>}
      {action}
    </div>
  );
}

export function Loading({ label }) {
  return <p className="text-lg text-ink-soft" role="status">{label}</p>;
}

// Meal photo with a real fallback (the old placeholder service no longer exists)
export function MealImage({ src, name, className = "", compact = false }) {
  if (src) {
    return <img src={src} alt={name || "Meal"} loading="lazy" className={`w-full h-full object-cover ${className}`} />;
  }
  // Small thumbnails show initials; larger slots show the name
  const label = compact
    ? (name || "Meal").split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("")
    : name || "Meal";
  return (
    <div aria-hidden={compact || undefined} className={`w-full h-full min-h-[96px] flex items-center justify-center bg-plantain-100 font-wide font-black ${compact ? "text-3xl" : "text-2xl"} text-ink/30 p-3 text-center break-words ${className}`}>
      {label}
    </div>
  );
}

export function HeartButton({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${label} from favourites` : `Save ${label} to favourites`}
      className="w-11 h-11 flex items-center justify-center bg-white border-2 border-ink active:scale-95 transition-transform"
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"
          fill={active ? "#d7261e" : "none"}
          stroke="#161616"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export function MealCard({ meal, vendorName, onVendor, onAdd, addLabel = "Add to cart", fav, onFav, footer }) {
  return (
    <li className="bg-white border-3 border-ink flex flex-col">
      <div className="relative aspect-[4/3] border-b-3 border-ink overflow-hidden">
        <MealImage src={meal.img || meal.imageURL} name={meal.name} />
        {onFav && (
          <div className="absolute top-3 right-3">
            <HeartButton active={fav} onClick={onFav} label={meal.name} />
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex justify-between items-start gap-4">
          <h3 className="text-xl font-bold leading-tight min-w-0 break-words">{meal.name}</h3>
          <span className="font-wide font-black text-xl whitespace-nowrap">{naira(meal.price)}</span>
        </div>
        {vendorName && (
          onVendor ? (
            <button type="button" onClick={onVendor} className="self-start text-left font-semibold underline underline-offset-4 hover:text-pepper-dark min-h-[44px]">
              {vendorName}
            </button>
          ) : (
            <p className="font-semibold">{vendorName}</p>
          )
        )}
        {typeof meal.purchaseCount === "number" && (
          <p className="text-sm text-ink-soft">{meal.purchaseCount > 0 ? `Ordered ${meal.purchaseCount} times` : "New on the menu"}</p>
        )}
        {onAdd && (
          <button type="button" onClick={onAdd} className="btn-pepper mt-auto w-full">{addLabel}</button>
        )}
        {footer}
      </div>
    </li>
  );
}

const STATUS_STYLE = {
  Pending: "bg-white text-ink",
  Preparing: "bg-plantain text-ink",
  Delivered: "bg-ink text-plantain",
};

export function StatusBadge({ status = "Pending" }) {
  return (
    <span className={`inline-block border-2 border-ink px-3 py-1 font-bold text-sm ${STATUS_STYLE[status] || STATUS_STYLE.Pending}`}>
      {status}
    </span>
  );
}
