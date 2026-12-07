import { Link, Navigate, Route, Routes } from "react-router-dom";
import StoreLayout from "@/components/StoreLayout";
import AuthPage from "@/pages/Auth";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Home from "@/pages/Home";
import MyOrders from "@/pages/MyOrders";
import Offers from "@/pages/Offers";
import ProductDetail from "@/pages/ProductDetail";
import Products from "@/pages/Products";

function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20 text-center">
      <h1 className="font-heading text-3xl font-bold">That page wandered off</h1>
      <Link to="/" className="mt-4 inline-block font-bold text-brand">Back to home</Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/auth" element={<Navigate to="/login" replace />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/my-orders" element={<Navigate to="/orders" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
