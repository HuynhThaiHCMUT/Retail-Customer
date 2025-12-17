import { Image } from "lucide-react";
import type { ProductDto } from "../../dto/product.dto";
import { useAppDispatch } from "../../store/hooks";
import { addItem } from "../../store/order";
import getImageUrl from "../../utils/get-image";
import { useDialog } from "../Dialog/Dialog";

type ProductCardProps = {
  product: ProductDto;
  onAdd?: (product: ProductDto, qty?: number) => void;
  className?: string;
};

function formatVnd(n: number) {
  return n.toLocaleString("vi-VN") + " đ";
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAdd,
  className,
}) => {
  const dispatch = useAppDispatch();
  const { success } = useDialog();
  const handleAdd = () => {
    if (onAdd) onAdd(product, 1);
    else
      dispatch(
        addItem({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          unit: product.baseUnit || "",
          total: product.price,
        })
      );
    success(`"${product.name}" đã được thêm vào giỏ hàng.`, "Thêm vào giỏ hàng thành công");
  };

  const picture = product.pictures?.[0];

  return (
    <article
      className={`product-card ${className}`}
      aria-labelledby={`p-${product.id}`}
    >
      <div className="product-card__img" aria-hidden>
        {picture ? (
          <img className="product-card__img"
            src={getImageUrl(picture)}
            alt={product.name}
          />
        ) : (
          <Image size={110} />
        )}
      </div>
      <h3 id={`p-${product.id}`} className="product-card__title">
        {product.name}
      </h3>
      <div className="product-card__price">
        {formatVnd(product.price)}
        {product.baseUnit ? ` / ${product.baseUnit}` : ""}
      </div>
      <button className="product-card__add" onClick={handleAdd}>
        Thêm vào giỏ hàng
      </button>
    </article>
  );
};