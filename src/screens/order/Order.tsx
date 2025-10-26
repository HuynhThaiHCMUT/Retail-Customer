import React from "react";
import { Header } from "../../components/Header/Header";
import { useAppSelector } from "../../store/hooks";
import OrderProductItem from "../../components/OrderProductItem/OrderProductItem";
import { useNavigate } from "react-router-dom";

const Order: React.FC = () => {
  const orderItems = useAppSelector((state) => state.order.items);
  const total = useAppSelector((state) => state.order.total);
  const navigate = useNavigate();

  return (
    <div className="rs-root">
      <Header />
      <main className="rs-main">
        <div className="order-container">
          <h2>Giỏ hàng</h2>
          {orderItems.length > 0 ? (
            <>
              <div className="order-list">
                {orderItems.map((item) => (
                  <OrderProductItem key={item.id} item={item} editable />
                ))}
              </div>
              <div className="order-summary">
                <h3 className="order-total">Tổng cộng: {total} VND</h3>
                <button className="btn btn-primary" onClick={() => navigate("/checkout")}>Thanh toán</button>
              </div>
            </>
          ) : (
            <div>
              <div className="empty-cart">Giỏ hàng của bạn đang trống.</div>
              <button className="btn btn-primary" onClick={() => navigate("/")}>Quay về trang chủ</button>
            </div>
            
          )}
        </div>
      </main>
    </div>
  );
};

export default Order;
