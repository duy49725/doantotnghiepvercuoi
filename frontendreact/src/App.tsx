import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import Register from "./auth/Register";
import Login from "./auth/Login";
import UserManagement from "./admin-view/User/UserManagement";
import RoleManagement from "./admin-view/Role/RoleManagement";
import AdminLayout from "./admin-view/layout";
import AttributeManagement from "./admin-view/Attribute/AttributeManagement";
import MenuManagement from "./admin-view/Menu/MenuManagement";
import CategoryManagement from "./admin-view/Category/CategoryManagement";
import ProductManagement from "./admin-view/Product/ProductManagement";
import ProductDetail from "./admin-view/Product/components/ProductDetail";
import ProductForm from "./admin-view/Product/components/ProductForm";
import LanguageKeyManagement from "./admin-view/Language/LanguageKeyManagement";
import LanguageItemManagement from "./admin-view/Language/LanguageItemManagement";
import LanguageManagement from "./admin-view/Language/LanguageManagement";
import VoucherManagement from "./admin-view/Voucher/VoucherManagement";
import CheckAuth from "./auth/CheckAuth";
import Layout from "./shopping-view/Layout";
import CategoryPage from "./shopping-view/category/CategoryPage";
import ProductDetailPage from "./shopping-view/product/ProductPage";
import CheckoutPage from "./shopping-view/checkout/CheckoutPage";
import CartPage from "./shopping-view/cart/CartPage";
import ProfilePage from "./shopping-view/profile/ProfilePage";
import BannerManagement from "./admin-view/Banner/BannerManagement";
import FooterManagement from "./admin-view/Footer/FooterManagement";
import OrderManagement from "./admin-view/Order/OrderManagement";
import OrderDetail from "./admin-view/Order/OrderDetail";
import { AdminDashboard } from "./admin-view/Dashboard/Dashboard";
import OrderSuccessPage from "./shopping-view/checkout/OrderSuccessPage";
import PromotionSubscriberManagement from "./admin-view/PromotionSubscriber/PromotionSubscriberManagement";
import Home from "./shopping-view/home/Home";
import ReviewManagement from "./admin-view/Review/ReviewManagement";

interface LayoutContext {
  selectedLangId: number;
  setSelectedLangId: React.Dispatch<React.SetStateAction<number>>;
}

function App() {
  const [selectedLangId, setSelectedLangId] = useState<number>(1);

  const layoutContext: LayoutContext = {
    selectedLangId,
    setSelectedLangId,
  };

  return (
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      <Route element={<Layout context={layoutContext} />}>
        <Route path="/" element={<Home />} />
        <Route path="/checkout" element={<CheckoutPage selectedLangId={selectedLangId} />} />
        <Route path="/cart" element={<CartPage selectedLangId={selectedLangId} />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/product/:slug" element={<ProductDetailPage />} />
        <Route path="/categories" element={<CategoryPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
      </Route>

      <Route element={<CheckAuth><AdminLayout /></CheckAuth>} path="/admin">
        <Route path="users" element={<UserManagement />} />
        <Route path="banners" element={<BannerManagement />} />
        <Route path="footers" element={<FooterManagement />} />
        <Route path="roles" element={<RoleManagement />} />
        <Route path="attributes" element={<AttributeManagement />} />
        <Route path="menus" element={<MenuManagement />} />
        <Route path="vouchers" element={<VoucherManagement />} />
        <Route path="categories" element={<CategoryManagement />} />
        <Route path="products" element={<ProductManagement />} />
        <Route path="language" element={<LanguageManagement />} />
        <Route path="languageItem" element={<LanguageItemManagement />} />
        <Route path="promotionSubscriber" element={<PromotionSubscriberManagement />} />
        <Route path="languageKey" element={<LanguageKeyManagement />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="products/create" element={<ProductForm />} />
        <Route path="products/edit/:id" element={<ProductForm />} />
        <Route path="orders" element={<OrderManagement />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="review" element={<ReviewManagement />} />
      </Route>
    </Routes>
  );
}

export default App;