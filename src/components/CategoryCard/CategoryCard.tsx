import { Image } from "lucide-react";

type CategoryCardProps = {
  title: string;
  picture?: string;
  subtitle?: string;
  className?: string;
};

export const CategoryCard: React.FC<CategoryCardProps> = ({ title, picture, subtitle, className = "" }) => (
  <div className={`cat-card card-center ${className}`}>
    <div className="cat-card__img card-media" aria-hidden>
      {picture ? <img className="cat-card__img" src={picture} alt={title} /> : <Image size={110} />}
    </div>
    <div className="card-title">{title}</div>
    {subtitle && <div className="card-sub">{subtitle}</div>}
  </div>
);