import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSignInMutation } from "../../services/api.ts";
import { useAppDispatch } from "../../store/hooks.ts";
import { setUser, setToken } from "../../store/auth.ts";
import { useLocation, useNavigate } from "react-router-dom";
import { SignInDtoSchema, type SignInDto } from "../../dto/auth.dto.ts";
import handleError from "../../utils/error-handler.ts";
import { Eye, EyeOff } from "lucide-react";
import Logo from "../../assets/logo.png";

export default function SignInPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [signIn, { isLoading }] = useSignInMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: Location })?.from?.pathname ?? "/";

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<SignInDto>({ resolver: zodResolver(SignInDtoSchema) });

  async function onSubmit(data: SignInDto) {
    try {
      const res = await signIn(data).unwrap();
      if (res.token) {
        const token = res.token;
        const refreshToken = res.refreshToken;
        dispatch(setToken({ token, refreshToken }));
      }

      dispatch(setUser(res));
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

        <h1 className="title">Đăng nhập</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="form">
          <label className="label">
            Số điện thoại
            <input
              {...register("phone")}
              className="input"
              autoComplete="phone"
            />
            {errors.phone && <div className="error">{errors.phone.message}</div>}
          </label>

          <label className="label passwordLabel">
            Mật khẩu
            <div className="password-wrap">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                className="input"
                autoComplete="current-password"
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

          <button className="btn btn-primary btn-full" type="submit" disabled={isLoading}>
            Đăng nhập
          </button>

          <button
            style={{ marginTop: 14 }}
            type="button"
            className="btn btn-full btn-outline"
            onClick={() => navigate("/signup", { state: { from: (location.state as { from?: Location })?.from } })}
          >
            Đăng ký
          </button>
        </form>
      </div>
    </div>
  );
}
