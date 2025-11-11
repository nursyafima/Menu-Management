import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, CirclePlay } from "lucide-react";
import Link from "next/link";

export default function Hero() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-(--breakpoint-xl) w-full mx-auto grid lg:grid-cols-2 gap-12 px-6 py-12">
        <div>
          <h1 className="mt-6 max-w-[17ch] text-4xl md:text-5xl lg:text-[2.75rem] xl:text-[3.25rem] font-semibold leading-[1.2]! tracking-tighter">
            Selamat Datang Di Aplikasi Order Menu Restoran
          </h1>
          <p className="mt-6 max-w-[60ch] sm:text-lg text-foreground/80">
            Aplikasi manajemen menu restoran yang memudahkan Anda dalam
            mengelola, menampilkan, dan menerima pesanan menu secara efisien.
          </p>
          <div className="mt-12 flex items-center gap-4">
            <Button size="lg" className="rounded-full text-base">
              <Link href="/order" className="flex items-center gap-2">
                Klik Disini Untuk Pesan <ArrowUpRight className="h-5! w-5!" />
              </Link>
            </Button>
          </div>
        </div>
        <img
          className="w-full aspect-[4/3.5] object-cover rounded-xl"
          src="/food.jpg"
        />
      </div>
    </div>
  );
}
