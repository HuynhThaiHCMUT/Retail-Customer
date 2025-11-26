import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSignUpMutation } from "../../services/api";
import { useAppDispatch } from "../../store/hooks";
import { setUser, setToken } from "../../store/auth";
import { useLocation, useNavigate } from "react-router-dom";
import { SignUpDtoSchema, type SignUpDto } from "../../dto/auth.dto";
import handleError from "../../utils/error-handler";
import { EyeOff, Eye } from "lucide-react";
import Logo from "../../assets/logo.png";

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [signUp, { isLoading }] = useSignUpMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: Location })?.from?.pathname ?? "/";

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<SignUpDto>({ resolver: zodResolver(SignUpDtoSchema) });

  async function onSubmit(data: SignUpDto) {
    try {
      const payload: SignUpDto = {
        name: data.name,
        phone: data.phone,
        password: data.password,
        confirmPassword: data.confirmPassword,
        email: data.email ?? undefined,
        role: data.role ?? undefined,
      };

      const res = await signUp(payload).unwrap();

      if (res.token) {
        const token = res.token;
        const refreshToken = res.refreshToken;
        dispatch(setToken({ token, refreshToken }));
      }

      dispatch(setUser((res)));
      if (from === "/signin" || from === "/signup") {
        navigate("/", { replace: true });
      } else {
        navigate(from, { replace: true });
      }

    } catch (err: unknown) {
      handleError(err);
    }
  }

  return (
    <div className="page">
      <div className="card">
        <img src={Logo} alt="RetailSync" className="auth-logo" />

        <h1 className="title">Đăng ký</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="form">
          <label className="label">
            Tên
            <input {...register("name")} className="input" />
            {errors.name && <div className="error">{errors.name.message}</div>}
          </label>

          <label className="label">
            Số điện thoại
            <input {...register("phone")} className="input" />
            {errors.phone && <div className="error">{errors.phone.message}</div>}
          </label>

          <label className="label passwordLabel">
            Mật khẩu
            <div className="password-wrap">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                className="input"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff />
                ) : (
                  <Eye />
                )}
              </button>
            </div>
            {errors.password && <div className="error">{errors.password.message}</div>}
          </label>

          <label className="label passwordLabel">
            Nhập lại mật khẩu
            <div className="password-wrap">
              <input
                {...register("confirmPassword")}
                type={showConfirm ? "text" : "password"}
                className="input"
              />
              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowConfirm((s) => !s)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff />
                ) : (
                  <Eye />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <div className="error">{errors.confirmPassword.message}</div>
            )}
          </label>

          <button className="btn btn-primary btn-full" type="submit" disabled={isLoading}>
            Đăng ký
          </button>

          <button
            style={{ marginTop: 14 }}
            type="button"
            className="btn btn-full btn-outline"
            onClick={() => navigate("/signin", { state: { from: (location.state as { from?: Location })?.from } })}
          >
            Quay về Đăng Nhập
          </button>
        </form>
      </div>
    </div>
  );
}
