import "./globals.css";
import Header from "../components/Header";

export const metadata = {
  title: "Ghar Kiraya – Houses & portions for rent in Pakistan",
  description: "Find houses, portions and rooms for rent, or post your own property with photos.",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="container main">{children}</main>
        <footer className="footer">
          <div className="container">
            Always visit a property and verify the owner before paying any advance.
          </div>
        </footer>
      </body>
    </html>
  );
}
