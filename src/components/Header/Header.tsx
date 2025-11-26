import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, ShoppingCart, User } from "lucide-react";
import Logo from "../../assets/logo.png";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { removeUser } from "../../store/auth";
import { useLocation, useNavigate } from "react-router-dom";

export const Header: React.FC = () => {
  const user = useAppSelector((state) => state.auth.user);
  const orderItems = useAppSelector((state) => state.order.items);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const logout = () => {
    dispatch(removeUser());
    setMenuOpen(false);
  };

  const toggleMenu = () => setMenuOpen((s) => !s);

  const onSearchSubmit = () => {
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!wrapperRef.current) return;
      if (e.target instanceof Node && !wrapperRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="rs-header">
      <div className="rs-header__inner">
        <img src={Logo} alt="RetailSync" className="rs-header__logo" onClick={() => navigate("/")} />

        <div className="rs-search">
          <input
            className="rs-search__input"
            placeholder="Tìm kiếm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchQuery.trim()) {
                onSearchSubmit();
              }
            }}
          />
          <button className="rs-search__btn" aria-label="Tìm kiếm" onClick={onSearchSubmit}>
            <Search size={16} />
          </button>
        </div>

        <div className="rs-header__actions">
          <button className="rs-header__actions cart-button" aria-label="Giỏ hàng" onClick={() => navigate("/order")}>
            <ShoppingCart />
            {Array.isArray(orderItems) && orderItems.length > 0 && (
              <span className="cart-button__badge" aria-label={`${orderItems.length} order items in cart`}>
                {orderItems.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
            <span className="rs-cart__text">Giỏ hàng</span>
          </button>

          {/* User wrapper: contains trigger and dropdown */}
          {user.token ? (
            <div className="rs-user-wrapper" ref={wrapperRef}>
            <button
              type="button"
              className="rs-user__trigger"
              aria-haspopup="true"
              aria-expanded={menuOpen}
              onClick={toggleMenu}
            >
              <User />
              <span className="rs-user__name">{user?.name || "Người dùng"}</span>
              <ChevronDown size={16} />
            </button>

            {menuOpen && (
              <div className="rs-user__menu" role="menu" aria-label="User menu">
                <button
                  type="button"
                  role="menuitem"
                  className="rs-user__menu-item"
                  onClick={logout}
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="rs-user__trigger" onClick={() => navigate("/signin", { state: { from: location } })}>
            Đăng nhập
          </button>
        )}
        </div>
      </div>
    </header>
  );
};
