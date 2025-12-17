import React from "react";
import { Header } from "../../components/Header/Header";
import OrderProductItem from "../../components/OrderProductItem/OrderProductItem";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { CreateOnlineOrderDtoSchema, type CreateOnlineOrderDto } from "../../dto/order.dto";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import handleError from "../../utils/error-handler";
import { useCreateOnlineOrderMutation } from "../../services/api";
import { clearOrder } from "../../store/order";
import type z from "zod";
import { useNavigate } from "react-router-dom";
import { useDialog } from "../../components/Dialog/Dialog";

const CheckoutSchema = CreateOnlineOrderDtoSchema.pick({
  customerName: true,
  address: true,
  phone: true,
});

type CheckoutFormData = z.infer<typeof CheckoutSchema>;

const Checkout: React.FC = () => {
  const orderItems = useAppSelector((state) => state.order.items);
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { error: errorDialog, success: successDialog } = useDialog();

  const [createOrder, { isLoading }] = useCreateOnlineOrderMutation();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CheckoutFormData>({ resolver: zodResolver(CheckoutSchema), defaultValues: {
    customerName: user.name || "",
    phone: user.phone || "",
    address: "",
  } });

  async function onSubmit(data: CheckoutFormData) {
    const payload: CreateOnlineOrderDto = {
      products: orderItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
        unit: item.unit,
      })),
      customerId: user.id ?? "",
      address: data.address,
      customerName: data.customerName,
      phone: data.phone ?? undefined,
      email: user.email ?? undefined,
    };

    const res = await createOrder(payload);
    
    if (res.error) {
      const error = handleError(res.error);
      await errorDialog("Lỗi khi tạo đơn hàng", error);
    } else {
      dispatch(clearOrder());
      await successDialog("Đặt hàng thành công", "Đơn hàng của bạn đã được tạo thành công.");
      navigate("/", { replace: true });
    }
  }

  return (
    <div className="rs-root">
      <Header />
      <main className="rs-main">
        <div className="checkout-container">
          <div className="checkout-info">
            <h2>Thông tin nhận hàng</h2>
            <div className="checkout-form">
              <form onSubmit={handleSubmit(onSubmit)} className="form">
                <label className="label">
                  Tên người nhận
                  <input {...register("customerName")} className="input" />
                  {errors.customerName && <div className="error">{errors.customerName.message}</div>}
                </label>
      
                <label className="label">
                  Số điện thoại
                  <input {...register("phone")} className="input" />
                  {errors.phone && <div className="error">{errors.phone.message}</div>}
                </label>

                <label className="label">
                  Địa chỉ
                  <input {...register("address")} className="input" />
                  {errors.address && <div className="error">{errors.address.message}</div>}
                </label>
      
                <button className="btn btn-primary btn-full" type="submit" disabled={isLoading}>
                  Đặt hàng
                </button>
              </form>
            </div>
          </div>
          <div className="checkout-cart">
            <h2>Đơn hàng</h2>
            {orderItems.map((item) => (
              <OrderProductItem key={item.id} item={item} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;
