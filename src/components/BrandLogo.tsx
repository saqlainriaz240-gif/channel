const DEFAULT_LOGO_PATH =
  '/assets/aistudio/Gemini_Generated_Image_ku42niku42niku42_0ab131f7.png';

export function BrandLogo({
  className = 'h-12 w-12',
  logoUrl,
}: {
  className?: string;
  logoUrl?: string;
}) {
  const src = logoUrl || DEFAULT_LOGO_PATH;

  return (
    <img
      src={src}
      alt="GCUF Knowledge Tree Logo"
      referrerPolicy="no-referrer"
      className={`${className} object-contain rounded-full bg-white shrink-0`}
    />
  );
}
