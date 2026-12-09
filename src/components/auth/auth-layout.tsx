import type { ReactNode } from "react";

export function AuthLayout({
  title,
  description,
  children,
  variant,
}: {
  title: string;
  description: string;
  children: ReactNode;
  variant?: "login";
}) {
  return (
    <div
      className={
        variant === "login"
          ? "wrap researcher-access researcher-access--login"
          : "wrap researcher-access"
      }
    >
      <header className="access-intro">
        <h1 className="section-title">{title}</h1>
        <p className="intro">{description}</p>
      </header>
      {children}
    </div>
  );
}
