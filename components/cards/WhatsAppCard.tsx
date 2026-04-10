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

export default function WhatsAppCard({ og, domain, resolvedImageUrl }: Props) {
  const title = og.twitterTitle || og.title || og.htmlTitle || "No title found";
  const image = og.twitterImage || resolvedImageUrl;

  return (
    <div className="flex flex-col gap-2 mx-auto">
      <div className="flex items-center gap-2">
        <Image
          src={"/social-icons/whatsapp.svg"}
          width={20}
          height={20}
          alt="WhatsApp"
        />
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
          WhatsApp
        </p>
      </div>

      {/* WhatsApp chat bubble style */}
      <div className="max-w-[320px]">
        <div className="bg-white rounded-lg overflow-hidden border border-gray-200 shadow-sm">
          {/* image */}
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

          {/* body with green left border like WhatsApp */}
          <div className="flex">
            <div className="w-1 bg-green-500 shrink-0" />
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-gray-900 leading-snug">
                {truncate(title, 100)}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{domain}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
