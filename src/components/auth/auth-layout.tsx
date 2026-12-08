import type { ReactNode } from "react";

export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="wrap researcher-access">
      <header className="access-intro">
        <h1 className="section-title">{title}</h1>
        <p className="intro">{description}</p>
      </header>
      {children}
    </div>
  );
}
