import Image from "next/image";
import type { ReactNode } from "react";

type Props = {
  title: string;
  image: string;
  children: ReactNode;
};

export default function AuthLayout({ title, image, children }: Props) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white md:flex-row">
      <main className="flex w-full flex-col items-center justify-center bg-[#F9FAFB] px-6 py-12 md:w-1/2 md:px-20">
        <Image
          src="/images/icons/logo.png"
          alt="Abricot"
          width={350}
          height={45}
          priority
          className="mb-16 h-auto w-[250px] md:mb-28 md:w-[350px]"
        />

        <div className="w-full max-w-sm">
          <h1 className="mb-8 text-center text-[45px] font-semibold text-(--color-accent) md:mb-10 md:text-[64px]">
            {title}
          </h1>
          {children}
        </div>
      </main>

      <div className="relative hidden min-h-screen md:block md:w-1/2">
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
