import { useEffect, type ReactNode } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import SignInPage from "./screens/auth/SignIn";
import HomePage from "./screens/home/HomePage";
import SignUpPage from "./screens/auth/SignUp";
import { restoreUser } from "./store/auth";
import ProductList from "./screens/product-list/ProductList";
import Order from "./screens/order/Order";
import Checkout from "./screens/checkout/Checkout";
import { useDialog } from "./components/Dialog/Dialog";

function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAppSelector((s) => s.auth.user.token);
  const location = useLocation();
  const { info } = useDialog();

  if (!token) {
    info("Vui lòng đăng nhập để tiếp tục.");
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}

export default function App() {
  const dispatch = useAppDispatch();
  
  useEffect(() => {
    dispatch(restoreUser());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/signin" element={<SignInPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/products" element={<ProductList />} />
      <Route path="/order" element={<Order />} />
      <Route
        path="/checkout"
        element={
          <RequireAuth>
            <Checkout />
          </RequireAuth>
        }
      />
      <Route path="/*" element={<HomePage />} />

      <Route path="*" element={<Navigate to="/*" replace />} />
    </Routes>
  );
}
