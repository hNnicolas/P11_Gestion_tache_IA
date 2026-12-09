export default function Footer() {
  return (
    <footer className="flex w-full flex-col items-center justify-between gap-2 bg-white px-4 py-5 md:flex-row md:px-16">
      <img
        src="/images/icons/logo-footer.png"
        alt="Abricot"
        width={101}
        height={13}
        loading="lazy"
        className="h-auto w-[101px]"
      />
      <p className="small-text">Abricot {new Date().getFullYear()}</p>
    </footer>
  );
}
