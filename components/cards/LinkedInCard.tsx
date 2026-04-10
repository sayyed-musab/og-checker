import type { OGData } from "@/types/og";
import Image from "next/image";

interface Props {
  og: OGData;
  domain: string;
  resolvedImageUrl: string | null;
}

function truncate(str: string | null, max: number): string {
  if (!str) return "";
  return str.length > max ? str.slice(0, max).trimEnd() + "..." : str;
}

export default function LinkedInCard({ og, domain, resolvedImageUrl }: Props) {
  const title = og.title || og.htmlTitle || "No title found";
  const image = resolvedImageUrl;

  return (
    <div className="flex flex-col gap-2 mx-auto">
      <div className="flex items-center gap-2">
        <Image
          src={"/social-icons/linkedin.svg"}
          width={20}
          height={20}
          alt="LinkedIn"
        />
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
          LinkedIn
        </p>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden bg-white max-w-125">
        {/* Image */}
        {image ? (
          <div className="w-full aspect-[1.91/1] bg-gray-100 overflow-hidden">
            <img
              src={image}
              alt="OG preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = "none";
                if (target.parentElement) {
                  target.parentElement.innerHTML =
                    '<div class="w-full h-full flex items-center justify-center"><p class="text-xs text-gray-400">Image failed to load</p></div>';
                }
              }}
            />
          </div>
        ) : (
          <div className="w-full aspect-[1.91/1] bg-gray-100 flex items-center justify-center">
            <p className="text-xs text-gray-400">No image</p>
          </div>
        )}

        {/* Body - LinkedIn has a grey background */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-900 leading-snug">
            {truncate(title, 119)}
          </p>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide">
            {domain}
          </p>
        </div>
      </div>
    </div>
  );
}
