export const metadata = {
  title: "AddRedeem",
  description: "Gana puntos viendo anuncios y canjéalos por recompensas"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/css/main.css" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
