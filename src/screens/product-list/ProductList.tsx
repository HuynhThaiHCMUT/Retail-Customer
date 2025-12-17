import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "../../components/Header/Header";
import { useGetProductsQuery } from "../../services/api";
import { ProductCard } from "../../components/ProductCard/ProductCard";

const ProductList: React.FC = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") ?? "";
  const categoriesFilter = searchParams.getAll("categories") ?? [];
  const { data: products = [], isLoading } = useGetProductsQuery({ name: searchQuery, categories: categoriesFilter.join(","), limit: 0 });

  useEffect(() => {
    console.log("Fetch products with search:", searchQuery);
  }, [searchQuery]);

  return (
    <div className="rs-root">
      <Header />
      <main className="rs-main">
        {products.length > 0 && (
          <div className="product-list">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
        {products.length === 0 && !isLoading && (
          <p>Không tìm thấy sản phẩm</p>
        )}
      </main>
    </div>
  );
};

export default ProductList;
