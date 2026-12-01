export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: 24, lineHeight: 1.6 }}>
      <h1>Backend API ажиллаж байна</h1>
      <p>Энэ төсөл API-only. Postman эсвэл curl-аар туршина уу.</p>
      <ul>
        <li>POST /api/time</li>
        <li>GET /api/db-check</li>
        <li>POST /api/auth/register</li>
        <li>POST /api/auth/login</li>
        <li>POST /api/auth/logout</li>
      </ul>
    </main>
  );
}
