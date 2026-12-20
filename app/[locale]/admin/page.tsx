"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { useI18n } from "@/lib/i18n/client";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useAdminProducts, useCategories, useAdminUsers, useAdminOrders, useDebouncedValue } from "@/lib/api/hooks";
import {
  Users, Package, Search, Tag, RefreshCw, Loader2, ShoppingBag,
} from "lucide-react";

const CustomersTable = dynamic(() => import("@/components/admin/CustomersTable").then(m => m.CustomersTable));
const ProductsTab = dynamic(() => import("@/components/admin/ProductsTab").then(m => m.ProductsTab));
const CategoriesTab = dynamic(() => import("@/components/admin/CategoriesTab").then(m => m.CategoriesTab));
const OrdersTab = dynamic(() => import("@/components/admin/OrdersTab").then(m => m.OrdersTab));

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const { locale, t } = useI18n();

  if (isLoading) {
    return (
      <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={24} className="animate-spin text-stone-300" />
          <p className="text-[10px] uppercase tracking-widest text-stone-300 font-bold">{t.admin.verifying}</p>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "admin") {
    redirect(`/${locale}/login`);
  }

  return <AdminContent />;
}

type Tab = "orders" | "customers" | "products" | "categories";

const ORDER_FILTERS = ["", "pending", "processing", "paid", "shipped", "delivered", "cancelled"] as const;

function AdminContent() {
  const { t } = useI18n();
  const a = t.admin;
  const [activeTab, setActiveTab] = useState<Tab>("orders");
  const [search, setSearch] = useState("");
  const [productsPage, setProductsPage] = useState(1);
  const [usersPage, setUsersPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [orderStatus, setOrderStatus] = useState("");

  const debouncedSearch = useDebouncedValue(search.trim());

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setProductsPage(1);
    setUsersPage(1);
    setOrdersPage(1);
  };

  const { products, meta: productsMeta, isLoading: loadingProducts, error: productsError, mutate: mutateProducts } = useAdminProducts(productsPage, debouncedSearch, activeTab === "products");
  const { categories, isLoading: loadingCategories, error: categoriesError, mutate: mutateCategories } = useCategories({ fresh: true });
  const { users, meta: usersMeta, isLoading: loadingUsers, error: usersError, mutate: mutateUsers } = useAdminUsers(usersPage, debouncedSearch, activeTab === "customers");
  const { orders, meta: ordersMeta, isLoading: loadingOrders, error: ordersError, mutate: mutateOrders } = useAdminOrders(ordersPage, debouncedSearch, orderStatus || undefined, activeTab === "orders");

  const apiError = productsError?.message || categoriesError?.message || usersError?.message || ordersError?.message || "";

  const handleRefresh = () => {
    mutateCategories();
    if (activeTab === "products") mutateProducts();
    if (activeTab === "customers") mutateUsers();
    if (activeTab === "orders") mutateOrders();
  };

  const isLoading = loadingProducts || loadingCategories || loadingUsers || loadingOrders;

  return (
    <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <Breadcrumbs className="mb-8" />

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <h1 className="text-3xl md:text-6xl font-serif text-stone-900">
              {a.title.start} <span className="italic text-brand">{a.title.emphasis}</span>
            </h1>
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-stone-400 hover:text-stone-900 transition-colors hover:cursor-pointer disabled:opacity-50 self-start sm:self-auto"
            >
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
              {a.refresh}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <div className="flex gap-0 border-b border-stone-200 sm:border-0 overflow-x-auto flex-nowrap">
              {([
                { key: "orders" as Tab, label: a.tabs.orders, icon: <ShoppingBag size={15} />, count: ordersMeta?.total },
                { key: "products" as Tab, label: a.tabs.products, icon: <Package size={15} />, count: productsMeta?.total },
                { key: "categories" as Tab, label: a.tabs.categories, icon: <Tag size={15} />, count: categories.length },
                { key: "customers" as Tab, label: a.tabs.customers, icon: <Users size={15} />, count: usersMeta?.total },
              ]).map((tab, i, arr) => (
                <button
                  key={tab.key}
                  onClick={() => { setActiveTab(tab.key); handleSearchChange(""); }}
                  className={`flex items-center gap-2 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] transition-colors hover:cursor-pointer ${activeTab === tab.key
                      ? "bg-stone-900 text-white"
                      : "bg-white text-stone-400 hover:text-stone-600 border border-stone-200"
                    } ${i === 0 ? "rounded-l" : i === arr.length - 1 ? "rounded-r" : ""}`}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? "bg-white/20 text-white" : "bg-stone-100 text-stone-400"
                      }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={a.search[activeTab]}
                aria-label={a.search[activeTab]}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded text-sm text-stone-900 font-light focus:border-brand outline-none transition-colors"
              />
            </div>
          </div>

          {apiError && (
            <div className="mb-6 px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded">
              {apiError}
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-4">
              <div className="flex gap-2 flex-wrap">
                {ORDER_FILTERS.map(s => (
                  <button
                    key={s}
                    onClick={() => { setOrderStatus(s); setOrdersPage(1); }}
                    className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full transition-colors ${orderStatus === s ? "bg-stone-900 text-white" : "bg-white border border-stone-200 text-stone-500 hover:text-stone-900"}`}
                  >
                    {s ? a.orders.statuses[s] : a.orders.all}
                  </button>
                ))}
              </div>
              <OrdersTab
                orders={orders}
                loading={loadingOrders}
                page={ordersPage}
                totalPages={ordersMeta?.totalPages ?? 0}
                onPageChange={setOrdersPage}
                mutate={mutateOrders}
              />
            </div>
          )}
          {activeTab === "customers" && (
            <CustomersTable
              search={debouncedSearch}
              users={users}
              loading={loadingUsers}
              page={usersPage}
              totalPages={usersMeta?.totalPages ?? 0}
              onPageChange={setUsersPage}
            />
          )}
          {activeTab === "categories" && (
            <CategoriesTab
              search={search}
              categories={categories}
              loading={loadingCategories}
            />
          )}
          {activeTab === "products" && (
            <ProductsTab
              products={products}
              categories={categories}
              loading={loadingProducts}
              page={productsPage}
              totalPages={productsMeta?.totalPages ?? 0}
              onPageChange={setProductsPage}
            />
          )}
        </div>
      </div>
    </main>
  );
}
