import { useState } from "react";

import { Alert, Form, Input } from "antd";
import { PiFingerprint } from "react-icons/pi";
import { Link, useLocation, useNavigate } from "react-router";

import CustomButton from "@components/CustomInputs/CustomButton/CustomButton";
import CustomInput from "@components/CustomInputs/CustomInput/CustomInput";
import { LANDING_PAGE_ROUTE } from "@infra/router/routes/general";
import {
  REGISTER_FIRST_PAGE_ROUTE,
  SIGN_IN_FIRST_PAGE_ROUTE,
} from "@infra/router/routes/public";
import { requestDemoSession } from "@infra/services/AuthProvider/helper/demoSession";
import { useAuth } from "@infra/services/AuthProvider/helper/useAuth";
import AuthLayout from "@pages/Auth/_shared/AuthLayout/AuthLayout";
import AuthTitle from "@pages/Auth/_shared/components/AuthTitle/AuthTitle";
import "@pages/Auth/SignIn/FirstPage/_signInFirstPage.scss";

type Fields = { name?: string; email: string; password: string };
const messages = {
  invalid: "ایمیل یا گذرواژه درست نیست.",
  duplicate: "با این ایمیل حساب آزمایشی ساخته شده است. وارد شوید.",
  unavailable: "امکان ورود یا ایجاد حساب موقتاً در دسترس نیست. حساب نمونه را امتحان کنید.",
  try_later: "تعداد تلاش‌ها زیاد است. چند دقیقه صبر کنید و دوباره تلاش کنید.",
};
const required = { required: true, message: "این فیلد را پر کنید." };

export default function DemoAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const signup = location.pathname === REGISTER_FIRST_PAGE_ROUTE;
  const created = new URLSearchParams(location.search).get("created") === "1";
  const { refreshDemoSession } = useAuth();
  const [pending, setPending] = useState<"form" | "sample" | null>(null);
  const [feedback, setFeedback] = useState("");

  async function submit(values?: Fields) {
    if (pending) return;
    setFeedback("");
    setPending(values ? "form" : "sample");
    try {
      const result = await requestDemoSession(
        !values
          ? { action: "sample" }
          : signup
            ? {
                action: "signup",
                name: values.name ?? "",
                email: values.email,
                password: values.password,
              }
            : { action: "login", email: values.email, password: values.password }
      );
      if (!result.ok) {
        setFeedback(
          signup && result.code === "invalid"
            ? "ایمیل ساختگی، نام نمایشی ۲ تا ۷۰ نویسه‌ای و گذرواژهٔ حداقل ۱۰ نویسه‌ای وارد کنید."
            : messages[result.code]
        );
        return;
      }
      if (signup && values) {
        navigate(`${SIGN_IN_FIRST_PAGE_ROUTE}?created=1`, { replace: true });
        return;
      }
      if (!(await refreshDemoSession?.())) {
        setFeedback(messages.unavailable);
        return;
      }
      navigate(LANDING_PAGE_ROUTE, { replace: true });
    } catch {
      setFeedback(messages.unavailable);
    } finally {
      setPending(null);
    }
  }

  return (
    <AuthLayout>
      <main className="signin-auth-first-page-container" dir="rtl">
        <div className="signin-auth-title-wrapper">
          <AuthTitle
            icon={PiFingerprint}
            label={signup ? "ساخت حساب آزمایشی" : "ورود به پنل آزمایشی"}
          />
        </div>
        <Form<Fields>
          key={signup ? "signup" : "login"}
          className="auth-signin-form-content-container"
          layout="vertical"
          onFinish={(value) => void submit(value)}
        >
          <div className="input-wrapper">
            <Alert
              type="info"
              showIcon
              message="نسخهٔ نمایشی مستقل"
              description="برای آزمایش از اطلاعات ساختگی و گذرواژه‌ای که جای دیگری استفاده نمی‌کنید استفاده کنید. هیچ ایمیل یا پیامکی ارسال نمی‌شود و این حساب دسترسی واقعی مدیریت ندارد."
            />
            {created && !feedback && (
              <Alert
                type="success"
                showIcon
                message="حساب آزمایشی ساخته شد. برای ادامه وارد شوید."
              />
            )}
            {feedback && <Alert role="alert" type="error" showIcon message={feedback} />}
            {signup && (
              <CustomInput
                name="name"
                label="نام نمایشی"
                maxLength={70}
                rules={[required, { min: 2, message: "حداقل دو نویسه." }]}
                autoComplete="nickname"
                disabled={Boolean(pending)}
              />
            )}
            <CustomInput
              name="email"
              label="ایمیل آزمایشی"
              type="email"
              dir="ltr"
              autoComplete="off"
              maxLength={254}
              placeholder="test@example.com"
              rules={[
                required,
                { type: "email", message: "ایمیل آزمایشی را درست وارد کنید." },
              ]}
              extra={
                signup
                  ? "از نشانی‌ای با دامنهٔ example.com، example.org، example.net یا ‎.test استفاده کنید."
                  : undefined
              }
              disabled={Boolean(pending)}
            />
            <Form.Item
              name="password"
              label="گذرواژه"
              rules={
                signup ? [required, { min: 10, message: "حداقل ۱۰ نویسه." }] : [required]
              }
            >
              <Input.Password
                id="password"
                dir="ltr"
                autoComplete={signup ? "new-password" : "current-password"}
                maxLength={128}
                disabled={Boolean(pending)}
              />
            </Form.Item>
          </div>
          <CustomButton
            type="primary"
            htmlType="submit"
            className="signin-panel-btn"
            loading={pending === "form"}
            disabled={Boolean(pending)}
          >
            {signup ? "ایجاد حساب آزمایشی" : "ورود به پنل"}
          </CustomButton>
          <CustomButton
            htmlType="button"
            type="default"
            loading={pending === "sample"}
            disabled={Boolean(pending)}
            onClick={() => void submit()}
            className="signin-panel-btn"
          >
            ورود با حساب نمونه
          </CustomButton>
          <Link
            className="underline underline-offset-4"
            to={signup ? SIGN_IN_FIRST_PAGE_ROUTE : REGISTER_FIRST_PAGE_ROUTE}
          >
            {signup ? "حساب دارم، ورود به پنل" : "ساخت حساب آزمایشی"}
          </Link>
        </Form>
      </main>
    </AuthLayout>
  );
}
