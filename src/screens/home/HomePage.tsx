import React from "react";
import type { ProductDto } from "../../dto/product.dto";
import type { RangeType, SummaryQueryDto } from "../../dto/report.dto";
import { useGetCategoriesQuery, useGetTopSoldQuery } from "../../services/api";
import { Header } from "../../components/Header/Header";
import { ProductCard } from "../../components/ProductCard/ProductCard";
import { CategoryCard } from "../../components/CategoryCard/CategoryCard";
import { Carousel } from "../../components/Carousel/Carousel";
import getImageUrl from "../../utils/get-image";
import { Link } from "react-router-dom";

const CategoryCarousel: React.FC = () => {
  const { data: categories = [] } = useGetCategoriesQuery();

  return (
    <Carousel
      title="Danh mục sản phẩm"
      items={categories}
      visibleCount={6}
      renderItem={(c, idx) => (
        <Link className="home-link" to={{
          pathname: "/products",
          search: `?categories=${c.name}`,
        }}>
          <CategoryCard
            key={idx}
            title={c.name}
            picture={getImageUrl(c.picture || "")}
            subtitle={`${c.productCount} sản phẩm`}
          />
        </Link>
      )}
    />
  );
};

type TopSoldCarouselProps = {
  params?: SummaryQueryDto;
};

const TopSoldCarousel: React.FC<TopSoldCarouselProps> = () => {
  const [range, setRange] = React.useState<RangeType>("day");
  const { data = [] } = useGetTopSoldQuery({ range });

  const handleRangeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value) {
      setRange(value as SummaryQueryDto["range"]);
    }
  };

  return (
    <Carousel<ProductDto>
      title="Sản phẩm bán chạy"
      headerAction={
        <select className="select range-selector" value={range} onChange={handleRangeChange}>
          <option value="day">24h trước</option>
          <option value="week">Tuần trước</option>
          <option value="month">Tháng trước</option>
        </select>
      }
      items={data}
      visibleCount={4}
      renderItem={(p) => <ProductCard key={p.id} product={p} />}
    />
  );
};

const HomePage: React.FC = () => (
  <div className="rs-root">
    <Header />
    <main className="rs-main">
      <CategoryCarousel />
      <TopSoldCarousel />
    </main>
  </div>
);

export default HomePage;
