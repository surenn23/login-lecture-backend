export const metadata = {
  title: "Login Lecture Backend",
  description: "API-only backend: Time, DB Check, Register, Login, Logout",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
