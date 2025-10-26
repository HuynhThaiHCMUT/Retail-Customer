import { type ReactNode } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import SignInPage from "./screens/auth/SignIn";
import HomePage from "./screens/home/HomePage";
import SignUpPage from "./screens/auth/SignUp";
import { restoreUser } from "./store/auth.slice";
import ProductList from "./screens/product-list/ProductList";
import Order from "./screens/order/Order";
import Checkout from "./screens/checkout/Checkout";

function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAppSelector((s) => s.auth.user.token);
  if (!token) {
    return <Navigate to="/signin" replace />;
  }
  return children;
}

export default function App() {
  const dispatch = useAppDispatch();
  dispatch(restoreUser());

  return (
    <Routes>
      <Route path="/signin" element={<SignInPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route
        path="/products"
        element={
          <RequireAuth>
            <ProductList />
          </RequireAuth>
        }
      />
      <Route
        path="/order"
        element={
          <RequireAuth>
            <Order />
          </RequireAuth>
        }
      />
      <Route
        path="/checkout"
        element={
          <RequireAuth>
            <Checkout />
          </RequireAuth>
        }
      />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <HomePage />
          </RequireAuth>
        }
      />

      <Route path="*" element={<Navigate to="/signin" replace />} />
    </Routes>
  );
}
